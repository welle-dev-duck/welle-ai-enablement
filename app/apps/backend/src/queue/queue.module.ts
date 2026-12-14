import { OutboxRepository } from './repositories/outbox.repository.js';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { QueueHealthController } from './controllers/queue-health.controller.js';
import { OutboxProcessor } from './processors/outbox.processor.js';
import { QueueHandlersService } from './queue-handlers.service.js';
import { QueueService } from './queue.service.js';
import { QueueOperationsService } from './services/queue-operations.service.js';
import { QueueProbeService } from './services/queue-probe.service.js';
import {
  JOB_REGISTRATION,
  OUTBOX_CANCELLATION,
  OUTBOX_PUBLISHER,
  TRANSACTIONAL_OUTBOX,
} from './queue.tokens.js';

@Module({
  imports: [ConfigModule],
  controllers: [QueueHealthController],
  providers: [
    OutboxRepository,
    QueueService,
    QueueOperationsService,
    QueueProbeService,
    QueueHandlersService,
    { provide: JOB_REGISTRATION, useExisting: QueueHandlersService },
    OutboxProcessor,
    { provide: OUTBOX_PUBLISHER, useExisting: QueueService },
    { provide: TRANSACTIONAL_OUTBOX, useExisting: QueueService },
    { provide: OUTBOX_CANCELLATION, useExisting: QueueService },
  ],
  exports: [
    OUTBOX_PUBLISHER,
    TRANSACTIONAL_OUTBOX,
    JOB_REGISTRATION,
    OUTBOX_CANCELLATION,
  ],
})
export class QueueModule {}
