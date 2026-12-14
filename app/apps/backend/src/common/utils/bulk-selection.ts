import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import type { BulkEntryDto } from '../dtos/bulk.request.dto.js';

export function bulkIds(entries: BulkEntryDto[]) {
  const ids = entries.map((entry) => entry.id);
  if (new Set(ids).size !== ids.length)
    throw new BadRequestException('Select each record only once.');
  return ids;
}

export function assertBulkCurrent(
  rows: Array<Pick<BulkEntryDto, 'id' | 'version'>>,
  entries: BulkEntryDto[],
) {
  if (rows.length !== entries.length) throw new NotFoundException();
  if (
    rows.some(
      (row) =>
        entries.find((entry) => entry.id === row.id)?.version !== row.version,
    )
  )
    throw new ConflictException(
      'The selection changed. Reload and review it again.',
    );
}
