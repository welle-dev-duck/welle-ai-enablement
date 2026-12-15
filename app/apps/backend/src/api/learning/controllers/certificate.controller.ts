import { ApiOperation } from '@nestjs/swagger';
import {
  Controller,
  Get,
  Header,
  Param,
  Query,
  ParseUUIDPipe,
  UseGuards,
  StreamableFile,
} from '@nestjs/common';
import { ApiOkResponse, ApiTags } from '@nestjs/swagger';
import {
  Session,
  type UserSession,
  AllowAnonymous,
} from '@thallesp/nestjs-better-auth';
import { PilotGuard } from '../../catalog/guards/pilot.guard.js';
import { CertificateQueryDto } from '../dtos/certificate.request.dto.js';
import {
  CertificatePageDto,
  CertificateVerificationDto,
} from '../dtos/certificate.response.dto.js';
import { CertificateService } from '../services/certificate.service.js';
@Controller('api/courses/certificates')
@ApiTags('Learning')
@UseGuards(PilotGuard)
export class CertificateController {
  constructor(private readonly certificates: CertificateService) {}
  @Get()
  @Header('Cache-Control', 'private, no-store')
  @ApiOkResponse({ type: CertificatePageDto })
  list(@Session() session: UserSession, @Query() query: CertificateQueryDto) {
    return this.certificates.list(session.user.id, session.user.name, query);
  }
  @Get(':id')
  @AllowAnonymous()
  @ApiOperation({ security: [] })
  @Header('Cache-Control', 'no-store')
  @ApiOkResponse({ type: CertificateVerificationDto })
  verify(@Param('id', ParseUUIDPipe) id: string) {
    return this.certificates.verify(id);
  }
  @Get(':id/pdf')
  @Header('Cache-Control', 'private, no-store')
  @ApiOkResponse({
    content: {
      'application/pdf': { schema: { type: 'string', format: 'binary' } },
    },
  })
  async download(
    @Session() session: UserSession,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    const buffer = await this.certificates.pdf(session.user.id, id);
    return new StreamableFile(buffer, {
      type: 'application/pdf',
      disposition: 'attachment; filename="welle-' + id + '.pdf"',
      length: buffer.length,
    });
  }
}
