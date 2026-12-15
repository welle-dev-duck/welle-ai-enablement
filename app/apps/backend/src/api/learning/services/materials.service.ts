import { courseAsset } from '../../../common/utils/course-asset.js';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import {
  ServiceForbiddenError,
  ServiceGoneError,
  ServiceNotFoundError,
  ServiceValidationError,
} from '../../../common/errors/service.error.js';
import type { MaterialQueryDto } from '../dtos/material.request.dto.js';

@Injectable()
export class MaterialsService {
  constructor(private readonly config: ConfigService) {}
  private signature(
    learner: string,
    course: string,
    file: string,
    expires: string,
  ) {
    const key =
      this.config.get<string>('STORAGE_SIGNING_KEY') ??
      this.config.getOrThrow<string>('BETTER_AUTH_SECRET');
    return createHmac('sha256', key)
      .update(JSON.stringify(['lesson', learner, course, file, expires]))
      .digest('base64url');
  }
  url(learner: string, course: string, file: string) {
    const expires = String(Date.now() + 15 * 60 * 1000);
    const signature = this.signature(learner, course, file, expires);
    return (
      '/api/courses/' +
      course +
      '/materials/' +
      file +
      '?' +
      new URLSearchParams({ expires, signature })
    );
  }
  async open(
    learner: string,
    course: string,
    file: string,
    query: MaterialQueryDto,
    range?: string,
  ) {
    const expected = Buffer.from(
      this.signature(learner, course, file, query.expires),
    );
    const supplied = Buffer.from(query.signature);
    if (
      expected.length !== supplied.length ||
      !timingSafeEqual(expected, supplied)
    )
      throw new ServiceForbiddenError();
    if (Number(query.expires) <= Date.now())
      throw new ServiceGoneError('Expired');
    if (!/^[a-z0-9-]+\.(webm|txt|mp3)$/.test(file))
      throw new ServiceNotFoundError();
    const asset = courseAsset(file);
    const meta = await stat(asset).catch(() => null);
    if (!meta?.isFile()) throw new ServiceNotFoundError();
    const size = meta.size;
    let start = 0,
      end = size - 1;
    if (range) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(range);
      if (!match || (!match[1] && !match[2]))
        throw new ServiceValidationError();
      start = match[1]
        ? Number(match[1])
        : Math.max(0, size - Number(match[2]));
      if (match[1] && match[2]) end = Math.min(end, Number(match[2]));
      if (start > end) throw new ServiceValidationError();
    }
    const download = file.endsWith('.txt');
    return {
      stream: createReadStream(asset, { start, end }),
      size,
      start,
      end,
      type: download
        ? 'text/plain; charset=utf-8'
        : file.endsWith('.mp3')
          ? 'audio/mpeg'
          : 'video/webm',
      disposition:
        (download ? 'attachment' : 'inline') + '; filename="' + file + '"',
    };
  }
}
