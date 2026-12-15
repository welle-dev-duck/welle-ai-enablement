import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { AllowAnonymous } from '@thallesp/nestjs-better-auth';
import { CatalogService } from '../services/catalog.service.js';
import { PilotGuard } from '../guards/pilot.guard.js';
import { CourseSummaryDto } from '../dtos/course.response.dto.js';

@Controller('api/courses')
@UseGuards(PilotGuard)
@ApiTags('Courses')
export class CatalogController {
  constructor(private readonly catalog: CatalogService) {}

  @AllowAnonymous()
  @Get()
  @ApiOkResponse({ type: [CourseSummaryDto] })
  list() {
    return this.catalog.list();
  }
}
