import { Controller, Get, Put, Req, Res } from '@nestjs/common';
import {
  receiveSignedUpload,
  serveSignedUrl,
  StorageDisk,
} from '@nestjs/storage';
import { ApiExcludeController } from '@nestjs/swagger';
import type { Request, Response } from 'express';

import { RateLimitFileUpload } from '../rate-limit/decorators/rate-limit.decorator.js';

@ApiExcludeController()
@Controller('api/storage/files')
export class StorageFilesController {
  constructor(private readonly disk: StorageDisk) {}

  @Get()
  download(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    return serveSignedUrl(this.disk, { req: request, res: response });
  }

  @Put()
  @RateLimitFileUpload()
  upload(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    return receiveSignedUpload(this.disk, {
      req: request,
      res: response,
      maxSize: 20_000_000,
    });
  }
}
