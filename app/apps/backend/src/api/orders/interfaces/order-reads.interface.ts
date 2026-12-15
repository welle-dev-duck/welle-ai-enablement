import type { CursorPaginationRequestDto } from '../../../common/dtos/cursor-pagination.request.dto.js';
import type { TeamOrdersPageDto } from '../dtos/order.response.dto.js';
export interface OrderReads {
  history(
    scope: { buyer: string },
    query: CursorPaginationRequestDto,
  ): Promise<TeamOrdersPageDto>;
}
