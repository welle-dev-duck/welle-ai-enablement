import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { AllowAnonymous } from '@thallesp/nestjs-better-auth';
import { QueueOperationsService } from '../services/queue-operations.service.js';

@AllowAnonymous()
@Controller('api/health')
export class QueueHealthController {
  constructor(private readonly operations: QueueOperationsService) {}

  @Get('live')
  live() {
    return { live: true };
  }

  @Get('ready')
  async ready() {
    const status = await this.operations.readiness();
    if (!status.ready)
      throw new ServiceUnavailableException('Dependencies unavailable.');
    return status;
  }
}
