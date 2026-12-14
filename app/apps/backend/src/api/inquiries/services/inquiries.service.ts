import { Injectable } from '@nestjs/common';
import { randomUUIDv7 } from 'node:crypto';
import type { CreateInquiryDto } from '../dtos/create-inquiry.request.dto.js';
import { InquiriesRepository } from '../repositories/inquiries.repository.js';

@Injectable()
export class InquiriesService {
  constructor(private readonly inquiries: InquiriesRepository) {}

  submit({ page, program, email, task }: CreateInquiryDto) {
    return this.inquiries.insert({
      id: randomUUIDv7(),
      page,
      program,
      email,
      task,
    });
  }
}
