import type { CertificateVerificationDto } from '../dtos/certificate.response.dto.js';
import { Inject, Injectable, Logger } from '@nestjs/common';
import { COURSE_NOTICES } from '../../notices/notices.tokens.js';
import type { CourseNotices } from '../../notices/interfaces/course-notices.interface.js';
import { UNIT_OF_WORK } from '../../../database/database.tokens.js';
import type { UnitOfWork } from '../../../database/interfaces/unit-of-work.interface.js';
import { ConfigService } from '@nestjs/config';
import type { CertificateQueryDto } from '../dtos/certificate.request.dto.js';
import { ServiceNotFoundError } from '../../../common/errors/service.error.js';
import { pdfEngine } from '../../../common/utils/pdf-engine.js';
import { courseOrigin } from '../../../config/web-origins.js';
import { CertificateRepository } from '../repositories/certificate.repository.js';
import { certificatePdf } from '../utils/certificate-pdf.js';
function present(row: {
  name: string;
  course: string;
  completedAt: Date;
}): Readonly<CertificateVerificationDto> {
  return {
    name: row.name,
    course: row.course,
    date: row.completedAt.toISOString().slice(0, 10),
    valid: Boolean(row.name.trim()),
  };
}
@Injectable()
export class CertificateService {
  constructor(
    @Inject(UNIT_OF_WORK) private readonly work: UnitOfWork,
    @Inject(COURSE_NOTICES)
    private readonly notices: Pick<CourseNotices, 'send'>,
    private readonly records: CertificateRepository,
    private readonly config: ConfigService,
  ) {}

  async verify(id: string) {
    const row = await this.records.verify(id.toLowerCase());
    if (!row?.name.trim()) throw new ServiceNotFoundError();
    return present(row);
  }

  async list(learner: string, name: string, query: CertificateQueryDto) {
    let page = await this.records.list(learner, query);
    if (name.trim() && page.data.some((row) => !row.name)) {
      await this.records.namePending(learner, name.trim());
      page = await this.records.list(learner, query);
    }
    for (const row of page.data) {
      if (!row.ready && row.name.trim())
        row.ready = await this.prepare(learner, row.id);
    }
    return {
      pagination: page.pagination,
      data: page.data.map((row) => ({
        ...present(row),
        ready: row.ready,
        id: row.id,
        version: row.version,
      })),
    };
  }

  // A failed render or storage transaction leaves the original completion intact.
  async prepare(learner: string, id: string) {
    try {
      await this.pdf(learner, id);
      return true;
    } catch {
      Logger.warn(
        'Certificate issuance deferred until retry',
        CertificateService.name,
      );
      return false;
    }
  }

  async pdf(learner: string, id: string) {
    const row = await this.records.privateCopy(id.toLowerCase(), learner);
    if (!row?.name.trim()) throw new ServiceNotFoundError();
    if (row.pdf) return row.pdf;
    const definition = certificatePdf(
      { ...present(row), id: row.id, version: row.version },
      courseOrigin(this.config) + '/courses/verify/' + row.id,
    );
    const buffer = await pdfEngine().createPdf(definition).getBuffer();
    const won = await this.work.run(async (tx) => {
      if (!(await this.records.store(tx, row.id, buffer))) return false;
      await this.notices.send(tx, {
        recipient: learner,
        outcome: 'certificate:' + row.id,
        subject: 'Elkészült a tanúsítványod',
        detail: row.course + ' · ' + present(row).date + ' · v' + row.version,
        href: '/library?certificate=' + row.id + '#certificates',
      });
      return true;
    });
    if (won) return buffer;
    const saved = await this.records.privateCopy(row.id, learner);
    if (!saved?.pdf) throw new ServiceNotFoundError();
    return saved.pdf;
  }
}
