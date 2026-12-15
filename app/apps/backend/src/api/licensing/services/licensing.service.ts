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
import { CatalogService } from '../../catalog/services/catalog.service.js';
import type { CourseSlug } from '../../catalog/types/course.types.js';
import { LicensingRepository } from '../repositories/licensing.repository.js';

@Injectable()
export class LicensingService {
  constructor(
    private readonly licenses: LicensingRepository,
    private readonly catalog: CatalogService,
    @Inject(UNIT_OF_WORK) private readonly work: UnitOfWork,
  ) {}

  library(id: string) {
    return this.licenses.library(id);
  }

  async lesson(id: string, slug: CourseSlug) {
    if (!(await this.licenses.owns(id, slug))) throw new ForbiddenException();
    return this.catalog.lesson(slug);
  }

  async fulfill(
    tx: AppTransaction,
    orderId: string,
    buyer: string,
    team: string | null,
    quantity: number,
    course: CourseSlug,
  ) {
    if (team) return this.licenses.issue(tx, orderId, team, quantity, course);
    if (!(await this.licenses.grant(tx, orderId, buyer, course)))
      throw new ConflictException();
  }

  async preview(id: string, link: string) {
    const row = await this.licenses.find(link);
    if (!row) throw new NotFoundException();
    return {
      course: row.course,
      owned: await this.licenses.owns(id, row.course),
      available:
        !row.disabled && (await this.licenses.used(row.orderId)) < row.quantity,
    };
  }

  claim(id: string, link: string) {
    return this.work.run(async (tx) => {
      // Serialize claims and link rotation on the batch. Count after acquiring its lock.
      const row = await this.licenses.find(link, tx);
      if (!row) throw new NotFoundException();
      if (!(await this.licenses.owns(id, row.course, tx))) {
        if (row.disabled) throw new GoneException();
        if ((await this.licenses.used(row.orderId, tx)) >= row.quantity)
          throw new ConflictException();
        // A competing order for this learner and course can win. The unique constraint leaves our capacity intact.
        await this.licenses.grant(tx, row.orderId, id, row.course);
      }
      return { course: row.course };
    });
  }

  list(team: string) {
    return this.licenses.list(team);
  }

  async change(team: string, link: string, disable: boolean) {
    if (!(await this.licenses.change(team, link, disable)))
      throw new NotFoundException();
  }
}
