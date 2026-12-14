import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { ApiNoContentResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AllowAnonymous } from '@thallesp/nestjs-better-auth';
import { RateLimitMutation } from '../../../rate-limit/decorators/rate-limit.decorator.js';
import { CreateInquiryDto } from '../dtos/create-inquiry.request.dto.js';
import { InquiriesService } from '../services/inquiries.service.js';

@ApiTags('Inquiries')
@Controller('api/inquiries')
export class InquiriesController {
  constructor(private readonly inquiries: InquiriesService) {}

  @Post()
  @AllowAnonymous()
  @RateLimitMutation()
  @HttpCode(204)
  @ApiOperation({ security: [] })
  @ApiNoContentResponse({ description: 'Inquiry saved' })
  submit(@Body() input: CreateInquiryDto) {
    return this.inquiries.submit(input);
  }
}
