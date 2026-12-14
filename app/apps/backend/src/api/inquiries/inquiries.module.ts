import { Module } from '@nestjs/common';
import { InquiriesController } from './controllers/inquiries.controller.js';
import { InquiriesRepository } from './repositories/inquiries.repository.js';
import { InquiriesService } from './services/inquiries.service.js';

@Module({
  controllers: [InquiriesController],
  providers: [InquiriesRepository, InquiriesService],
})
export class InquiriesModule {}
