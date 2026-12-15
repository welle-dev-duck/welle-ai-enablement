import { courseAsset } from '../../../common/utils/course-asset.js';
import { stat } from 'node:fs/promises';
import type { CatalogRevision } from '../types/course.types.js';
import type { CourseSummaryDto } from '../dtos/course.response.dto.js';
import { Injectable, Logger, type OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { pilotEnabled } from '../../../config/web-origins.js';
import { pilotCatalog } from '../courses.hu.js';
import { CatalogRepository } from '../repositories/catalog.repository.js';
import { catalogSchema } from '../types/course.types.js';

@Injectable()
export class CatalogService implements OnModuleInit {
  constructor(
    private readonly repository: CatalogRepository,
    private readonly config: ConfigService,
  ) {}

  async onModuleInit() {
    if (pilotEnabled(this.config)) await this.synchronize(pilotCatalog);
  }

  async synchronize(input: unknown) {
    const parsed = catalogSchema.safeParse(input);
    if (!parsed.success || !(await this.mediaAvailable(parsed.data))) {
      if (!(await this.repository.latest()))
        throw parsed.error ?? new Error('Missing private course media');
      Logger.warn(
        'Invalid catalog revision. Keeping the last published version.',
        CatalogService.name,
      );
      return false;
    }
    return this.repository.publish(parsed.data);
  }

  private async mediaAvailable(revision: CatalogRevision) {
    const files = new Set(
      revision.courses.flatMap((c) =>
        c.lessons.flatMap((l) => [
          ...l.blocks.flatMap((b) => (b.asset ? [b.asset] : [])),
          ...(l.narration?.recordings.map((r) => r.asset) ?? []),
        ]),
      ),
    );
    const checks = await Promise.all(
      [...files].map(async (file) => {
        const info = await stat(courseAsset(file)).catch(() => null);
        return info?.isFile() && info.size > (file.endsWith('.mp3') ? 256 : 0);
      }),
    );
    return checks.every(Boolean);
  }
  async list(): Promise<CourseSummaryDto[]> {
    return (await this.repository.list()).filter((c) => c.listed);
  }
}
