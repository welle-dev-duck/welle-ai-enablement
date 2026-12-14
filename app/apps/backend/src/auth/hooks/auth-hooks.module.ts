import { Module } from '@nestjs/common';
import { AuthPersistenceModule } from '../auth-persistence.module.js';

import { SessionCreateHook } from './session-create.hook.js';

@Module({
  imports: [AuthPersistenceModule],
  providers: [SessionCreateHook],
})
export class AuthHooksModule {}
