import { applyDecorators, type Type } from '@nestjs/common';
import { ApiExtraModels, ApiOkResponse, getSchemaPath } from '@nestjs/swagger';

import { CursorPaginationMetadataResponseDto } from '../dtos/cursor-pagination-metadata.response.dto.js';
import { PaginatedResponseDto } from '../dtos/paginated.response.dto.js';

export function ApiPaginatedResponse<TModel extends Type<unknown>>(
  model: TModel,
) {
  return applyDecorators(
    ApiExtraModels(
      PaginatedResponseDto,
      CursorPaginationMetadataResponseDto,
      model,
    ),
    ApiOkResponse({
      schema: {
        allOf: [
          { $ref: getSchemaPath(PaginatedResponseDto) },
          {
            type: 'object',
            required: ['data'],
            properties: {
              data: {
                items: { $ref: getSchemaPath(model) },
                type: 'array',
              },
            },
          },
        ],
      },
    }),
  );
}
