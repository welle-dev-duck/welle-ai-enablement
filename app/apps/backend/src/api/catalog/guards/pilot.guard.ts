import {
  Injectable,
  NotFoundException,
  type CanActivate,
} from '@nestjs/common';
import { pilotEnabled } from '../../../config/web-origins.js';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class PilotGuard implements CanActivate {
  constructor(private readonly config: ConfigService) {}

  canActivate() {
    if (!pilotEnabled(this.config)) throw new NotFoundException();
    return true;
  }
}
