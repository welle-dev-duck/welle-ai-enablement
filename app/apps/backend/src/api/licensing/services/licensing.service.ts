import { COURSE_NOTICES } from '../../notices/notices.tokens.js';
import type { CourseNotices } from '../../notices/interfaces/course-notices.interface.js';
import type { CourseFulfillment } from '../interfaces/course-fulfillment.interface.js';
import type { Fulfillment } from '../types/fulfillment.types.js';
import { ServiceConflictError } from '../../../common/errors/service.error.js';
import type {
  CourseAccessDto,
  ClaimPreviewDto,
  LibraryEntryDto,
  BatchDto,
} from '../dtos/claim.response.dto.js';
import type { PilotLessonDto } from '../../catalog/dtos/course.response.dto.js';
import {
  ConflictException,
  ForbiddenException,
  GoneException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { UNIT_OF_WORK } from '../../../database/database.tokens.js';
import type { UnitOfWork } from '../../../database/interfaces/unit-of-work.interface.js';
import type { AppTransaction } from '../../../database/types/database.types.js';
import { CATALOG_READS } from '../../catalog/catalog.tokens.js';
import type { CatalogReads } from '../../catalog/interfaces/catalog-reads.interface.js';
import { LicensingRepository } from '../repositories/licensing.repository.js';

@Injectable()
export class LicensingService implements CourseFulfillment {
  constructor(
    @Inject(COURSE_NOTICES) private readonly notices: CourseNotices,
    private readonly licenses: LicensingRepository,
    @Inject(CATALOG_READS) private readonly catalog: CatalogReads,
    @Inject(UNIT_OF_WORK) private readonly work: UnitOfWork,
  ) {}

  async offers(id: string) {
    const mine = await this.licenses.library(id);
    return (await this.catalog.list()).filter((c) =>
      mine.some((l) => l.course === c.id),
    );
  }
  async library(id: string): Promise<LibraryEntryDto[]> {
    const slug = await this.catalog.slugs();
    return (await this.licenses.library(id)).map((row) => ({
      licenseId: row.licenseId,
      course: slug(row.course),
    }));
  }

  async lesson(id: string, slug: string): Promise<PilotLessonDto> {
    const course = await this.catalog.summary(slug, undefined, true);
    if (!(await this.licenses.owns(id, course.id)))
      throw new ForbiddenException();
    const { course: content } = await this.catalog.content(course.id);
    const { id: lessonId, chapterId, title, blocks } = content.lessons[0];
    const field = (kind: (typeof blocks)[number]['kind']) =>
      blocks.find((b) => b.kind === kind)?.text ?? '';
    return {
      id: lessonId,
      chapterId,
      title,
      introduction: field('paragraph'),
      example: field('example'),
      question: field('question'),
      answer: field('explanation'),
    };
  }

  async fulfill(
    tx: AppTransaction,
    { orderId, buyer, team, quantity, course, fulfillmentId }: Fulfillment,
  ) {
    if (team) return this.licenses.issue(tx, orderId, team, quantity, course);
    if (!(await this.licenses.grant(tx, orderId, buyer, course, fulfillmentId)))
      throw new ServiceConflictError();
    await this.notices.activate(tx, buyer, course);
  }

  async preview(id: string, link: string): Promise<ClaimPreviewDto> {
    const row = await this.licenses.find(link);
    if (!row) throw new NotFoundException();
    const { course } = await this.catalog.content(row.course);
    return {
      course: course.slug,
      title: course.title,
      owned: await this.licenses.owns(id, row.course),
      disabled: row.disabled,
      available:
        !row.disabled && (await this.licenses.used(row.orderId)) < row.quantity,
    };
  }

  claim(
    id: string,
    link: string,
    reviewedAccount?: string,
  ): Promise<CourseAccessDto> {
    return this.work.run(async (tx) => {
      if (reviewedAccount && reviewedAccount !== id)
        throw new ForbiddenException();
      // Serialize claims and link rotation on the batch. Count after acquiring its lock.
      const row = await this.licenses.find(link, tx);
      if (!row) throw new NotFoundException();
      if (!(await this.licenses.owns(id, row.course, tx))) {
        if (row.disabled) throw new GoneException();
        if ((await this.licenses.used(row.orderId, tx)) >= row.quantity)
          throw new ConflictException();
        // A competing order for this learner and course can win. The unique constraint leaves our capacity intact.
        if (await this.licenses.grant(tx, row.orderId, id, row.course))
          await this.notices.activate(tx, id, row.course);
      }
      const slug = await this.catalog.slugs(tx);
      return { course: slug(row.course) };
    });
  }

  async list(team: string): Promise<BatchDto[]> {
    const offers = await this.catalog.list();
    return (await this.licenses.list(team)).map(
      ({ orderId, course, link, quantity, disabled, remaining }) => {
        const offer = offers.find((c) => c.id === course);
        if (!offer) throw new NotFoundException();
        return {
          orderId,
          courseId: course,
          title: offer.title,
          course: offer.slug,
          link,
          quantity,
          disabled,
          remaining,
        };
      },
    );
  }

  async change(team: string, link: string, disable: boolean) {
    if (!(await this.licenses.change(team, link, disable)))
      throw new NotFoundException();
  }
}
