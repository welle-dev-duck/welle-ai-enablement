import {
  ServiceConflictError,
  ServiceNotFoundError,
} from '../../../common/errors/service.error.js';
import { UNIT_OF_WORK } from '../../../database/database.tokens.js';
import type { UnitOfWork } from '../../../database/interfaces/unit-of-work.interface.js';
import { CustomersRepository } from '../repositories/customers.repository.js';
import { Inject, Injectable } from '@nestjs/common';
import type {
  BulkArchiveDto,
  BulkSelectionDto,
} from '../../../common/dtos/bulk.request.dto.js';
import type { ArchiveDto } from '../../../common/dtos/version.request.dto.js';
import type { ListWorkspaceDto } from '../../../common/dtos/workspace-query.request.dto.js';
import {
  assertBulkCurrent,
  bulkIds,
} from '../../../common/utils/bulk-selection.js';
import { PROJECT_READS } from '../../projects/projects.tokens.js';
import type { ProjectReads } from '../../projects/interfaces/project-reads.interface.js';
import type { AppTransaction } from '../../../database/types/database.types.js';
import type {
  CustomerInputDto,
  UpdateCustomerDto,
} from '../dtos/customer.request.dto.js';

@Injectable()
export class CustomersService {
  constructor(
    private readonly repository: CustomersRepository,
    @Inject(UNIT_OF_WORK) private readonly unitOfWork: UnitOfWork,
    @Inject(PROJECT_READS) private readonly projects: ProjectReads,
  ) {}

  async list(organizationId: string, input: ListWorkspaceDto) {
    return this.repository.list(organizationId, input);
  }

  async get(organizationId: string, id: string) {
    return this.repository.require(organizationId, id);
  }

  create(
    organizationId: string,
    input: CustomerInputDto,
    transaction?: AppTransaction,
  ) {
    return this.repository.create(organizationId, input, transaction);
  }

  async update(organizationId: string, id: string, input: UpdateCustomerDto) {
    await this.get(organizationId, id);
    return this.repository.updateCurrent(organizationId, id, input);
  }

  archive(organizationId: string, id: string, input: ArchiveDto) {
    return this.unitOfWork.run(async (tx) => {
      const [current] = await this.repository.lockVersions(tx, organizationId, [
        id,
      ]);
      if (!current) throw new ServiceNotFoundError();
      if (current.version !== input.version)
        throw new ServiceConflictError('The customer has changed.');
      const [saved] = await this.repository.archive(
        tx,
        organizationId,
        [id],
        input.archived,
      );
      return saved;
    });
  }

  bulkArchive(organizationId: string, input: BulkArchiveDto) {
    const ids = bulkIds(input.entries);
    return this.unitOfWork.run(async (tx) => {
      const rows = await this.repository.lockVersions(tx, organizationId, ids);
      assertBulkCurrent(rows, input.entries);
      await this.repository.archive(tx, organizationId, ids, input.archived);
      return { affectedCount: ids.length };
    });
  }

  delete(organizationId: string, id: string, version: number) {
    return this.unitOfWork.run(async (tx) => {
      const [current] = await this.repository.lockVersions(tx, organizationId, [
        id,
      ]);
      if (!current) throw new ServiceNotFoundError();
      if (current.version !== version)
        throw new ServiceConflictError('The customer has changed.');
      await this.deleteLocked(
        tx,
        organizationId,
        [id],
        'This customer belongs to projects. Remove the project links or archive the customer.',
      );
      return { id: current.id };
    });
  }

  bulkDelete(organizationId: string, input: BulkSelectionDto) {
    const ids = bulkIds(input.entries);
    return this.unitOfWork.run(async (tx) => {
      const rows = await this.repository.lockVersions(tx, organizationId, ids);
      assertBulkCurrent(rows, input.entries);
      await this.deleteLocked(
        tx,
        organizationId,
        ids,
        'A selected customer belongs to projects. Remove its project links or archive it.',
      );
      return { affectedCount: ids.length };
    });
  }

  private async deleteLocked(
    tx: AppTransaction,
    organizationId: string,
    ids: string[],
    projectLinkMessage: string,
  ) {
    if (await this.projects.hasCustomerLinks(tx, organizationId, ids))
      throw new ServiceConflictError(projectLinkMessage);
    await this.repository.deleteCurrent(tx, organizationId, ids);
  }
}
