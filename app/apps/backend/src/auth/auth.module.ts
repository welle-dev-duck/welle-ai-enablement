import { NoticesModule } from '../api/notices/notices.module.js';
import { InvitationsModule } from './invitations.module.js';
import { InvitationService } from './services/invitation.service.js';
import { OwnershipController } from './controllers/ownership.controller.js';
import { MembershipService } from './services/membership.service.js';
import { DatabaseModule } from '../database/database.module.js';
import { JoinController } from './controllers/join.controller.js';

import { JoinService } from './services/join.service.js';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { getDrizzleToken } from '@nestjs/drizzle';
import { AuthModule as BetterAuthModule } from '@thallesp/nestjs-better-auth';
import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import {
  APIError,
  createAuthMiddleware,
  getSessionFromCtx,
} from 'better-auth/api';
import {
  authBaseUrl,
  pilotEnabled,
  signInOrigin,
  trustedOrigins,
} from '../config/web-origins.js';
import {
  admin,
  emailOTP,
  organization,
  oneTimeToken,
} from 'better-auth/plugins';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { randomUUIDv7 } from 'node:crypto';
import {
  organizationCountrySchema,
  organizationSettingsSchema,
} from '../common/types/country.types.js';
import {
  preferredLocaleField,
  localeSchema,
  Locale,
} from '../common/types/locale.types.js';
import { readTrustedProxies } from '../config/environment.js';
import * as schema from './models/auth.schema.js';
import type { EmailNotifier } from '../notifications/interfaces/email-notifier.interface.js';
import { NotificationsModule } from '../notifications/notifications.module.js';
import { EMAIL_NOTIFIER } from '../notifications/notifications.tokens.js';
import { RateLimitStorageModule } from '../rate-limit/rate-limit-storage.module.js';
import { SharedRateLimitService } from '../rate-limit/services/shared-rate-limit.service.js';
import { BetterAuthRateLimitPolicy } from '../rate-limit/types/rate-limit.types.js';
import { ActiveOrganizationGuard } from './guards/active-organization.guard.js';
import {
  AUTH_ACCESS,
  ORGANIZATION_IDENTITIES,
  ORGANIZATION_MEMBERSHIPS,
} from './auth.tokens.js';
import { AuthAccessRepository } from './repositories/auth-access.repository.js';
import { OrganizationIdentitiesRepository } from './repositories/organization-identities.repository.js';
import { AuthPersistenceModule } from './auth-persistence.module.js';
import { AuthHooksModule } from './hooks/auth-hooks.module.js';
import {
  ac as organizationAccess,
  admin as organizationAdmin,
  member as organizationMember,
  owner as organizationOwner,
} from './organization-permissions.js';
import { authEmailMessages } from './types/auth-email.types.js';
import { OrgRole, UserRole } from './types/auth-role.types.js';
import { MemberActivityAction } from './types/member-activity.types.js';
import {
  admin as platformAdmin,
  user as platformUser,
  ac as userAccess,
} from './user-permissions.js';
import {
  EmailOtpPolicy,
  RetiredPasswordPaths,
} from './types/email-otp.types.js';

@Module({
  controllers: [OwnershipController, JoinController],
  imports: [
    NoticesModule,
    DatabaseModule,
    AuthPersistenceModule,
    BetterAuthModule.forRootAsync({
      imports: [
        AuthPersistenceModule,
        AuthHooksModule,
        ConfigModule,
        InvitationsModule,
        NotificationsModule,
        RateLimitStorageModule,
      ],
      inject: [
        getDrizzleToken(),
        ConfigService,
        InvitationService,
        EMAIL_NOTIFIER,
        SharedRateLimitService,
        AuthAccessRepository,
        MembershipService,
      ],
      useFactory: (
        database: NodePgDatabase<typeof schema>,
        config: ConfigService,
        invitations: InvitationService,
        emailNotifications: EmailNotifier,
        rateLimit: SharedRateLimitService,
        access: AuthAccessRepository,
        membership: MembershipService,
      ) => {
        const invitationOrigin = signInOrigin(config);
        const activity = async (
          organizationId: string,
          userId: string,
          action: MemberActivityAction,
          target: string,
          targetId: string,
        ) =>
          access.recordActivity(
            organizationId,
            userId,
            action,
            target,
            targetId,
          );
        const emailMessages = async (email: string) => {
          const locale = await access.preferredLocale(email);
          return authEmailMessages[
            localeSchema.safeParse(locale).data ?? Locale.HUNGARIAN
          ];
        };

        const options = {
          auth: betterAuth({
            appName: 'Welle',
            advanced: {
              database: { generateId: () => randomUUIDv7() },
              ipAddress: {
                trustedProxies: readTrustedProxies(
                  config.get<string>('AUTH_TRUSTED_PROXIES'),
                ),
              },
            },
            baseURL: authBaseUrl(config),
            trustedOrigins: trustedOrigins(config),
            disabledPaths: [...RetiredPasswordPaths],
            socialProviders: {
              ...(config.get<string>('GOOGLE_CLIENT_ID') &&
              config.get<string>('GOOGLE_CLIENT_SECRET')
                ? {
                    google: {
                      clientId: config.getOrThrow<string>('GOOGLE_CLIENT_ID'),
                      clientSecret: config.getOrThrow<string>(
                        'GOOGLE_CLIENT_SECRET',
                      ),
                    },
                  }
                : {}),
              ...(config.get<string>('APPLE_CLIENT_ID') &&
              config.get<string>('APPLE_CLIENT_SECRET')
                ? {
                    apple: {
                      clientId: config.getOrThrow<string>('APPLE_CLIENT_ID'),
                      clientSecret: config.getOrThrow<string>(
                        'APPLE_CLIENT_SECRET',
                      ),
                    },
                  }
                : {}),
            },
            session: {
              cookieCache: {
                enabled: !pilotEnabled(config),
                maxAge: 60,
              },
            },
            databaseHooks: {},
            hooks: {
              before: createAuthMiddleware(async (ctx) => {
                const accept = ctx.path === '/organization/accept-invitation';
                const change = ctx.path === '/organization/update-member-role';
                const leave = ctx.path === '/organization/leave';
                const remove = ctx.path === '/organization/remove-member';
                if (
                  ctx.path !== '/organization/invite-member' &&
                  !(
                    pilotEnabled(config) &&
                    (leave || remove || change || accept)
                  )
                )
                  return;
                if (!ctx.body || (leave && !ctx.body.organizationId))
                  throw new APIError('BAD_REQUEST');
                const current = await getSessionFromCtx(ctx, {
                  disableCookieCache: true,
                });
                if (!current) throw new APIError('UNAUTHORIZED');
                if (accept)
                  return ctx.json(
                    await invitations.accept(
                      ctx.body.invitationId,
                      current.user.id,
                      current.session.id,
                    ),
                  );
                const org = current.session.activeOrganizationId;
                if (
                  !org ||
                  (ctx.body.organizationId &&
                    org !== ctx.body.organizationId) ||
                  ctx.body.resend
                )
                  throw new APIError('FORBIDDEN');
                if (change) {
                  const updated = await membership.setRole(
                    org,
                    current.user.id,
                    current.session.id,
                    ctx.body.memberId,
                    ctx.body.role,
                  );
                  return ctx.json(updated);
                }
                if (leave || remove) {
                  const reference = ctx.body.memberIdOrEmail;
                  if (remove && (typeof reference !== 'string' || !reference))
                    throw new APIError('BAD_REQUEST');
                  const departed = await membership.depart(
                    org,
                    current.user.id,
                    current.session.id,
                    leave ? undefined : reference,
                  );
                  return ctx.json(leave ? departed : { member: departed });
                }
                if (pilotEnabled(config))
                  return ctx.json(
                    await invitations.create(
                      org,
                      current.user.id,
                      current.session.id,
                      ctx.body.email,
                      ctx.body.role,
                    ),
                  );
                const actor = await access.membership(
                  org,
                  current.user.id,
                  current.session.id,
                );
                if (
                  !actor ||
                  !(
                    (ctx.body.role === OrgRole.MEMBER &&
                      (actor.role === OrgRole.OWNER ||
                        actor.role === OrgRole.ADMIN)) ||
                    (ctx.body.role === OrgRole.ADMIN &&
                      actor.role === OrgRole.OWNER)
                  )
                )
                  throw new APIError('FORBIDDEN');
              }),
            },
            rateLimit: {
              enabled: true,
              customStorage: rateLimit.auth,
              ...BetterAuthRateLimitPolicy.DEFAULT,
              customRules: {
                '/get-session': BetterAuthRateLimitPolicy.SESSION_READ,
                '/one-time-token/verify':
                  BetterAuthRateLimitPolicy.SESSION_TRANSFER,
                '/sign-in/email-otp': BetterAuthRateLimitPolicy.SIGN_IN,
                '/email-otp/send-verification-otp':
                  BetterAuthRateLimitPolicy.EMAIL_DELIVERY,
                '/email-otp/request-email-change':
                  BetterAuthRateLimitPolicy.EMAIL_DELIVERY,
                '/email-otp/change-email':
                  BetterAuthRateLimitPolicy.CREDENTIAL_CHANGE,
              },
            },
            database: drizzleAdapter(database, {
              provider: 'pg',
            }),
            user: {
              additionalFields: { preferredLocale: preferredLocaleField },
            },
            plugins: [
              ...(pilotEnabled(config)
                ? [oneTimeToken({ expiresIn: 1, storeToken: 'hashed' })]
                : []),
              emailOTP({
                otpLength: EmailOtpPolicy.LENGTH,
                expiresIn: EmailOtpPolicy.EXPIRES_IN_SECONDS,
                allowedAttempts: EmailOtpPolicy.ALLOWED_ATTEMPTS,
                storeOTP: 'hashed',
                changeEmail: { enabled: true, verifyCurrentEmail: true },
                async sendVerificationOTP({ email, otp }) {
                  const messages = await emailMessages(email);
                  await emailNotifications.send({
                    to: email,
                    subject: messages.otpSubject,
                    text: `${messages.otpText} ${otp}. ${messages.otpExpiry}`,
                  });
                },
              }),
              admin({
                ac: userAccess,
                roles: {
                  [UserRole.ADMIN]: platformAdmin,
                  [UserRole.USER]: platformUser,
                },
              }),
              organization({
                schema: organizationCountrySchema,
                // Organization routes do not run additional-field input validators.
                requireEmailVerificationOnInvitation: true,
                organizationHooks: {
                  beforeAcceptInvitation: async ({ invitation, user }) => {
                    if (
                      !(await access.verifiedRecipient(
                        user.id,
                        invitation.email,
                      ))
                    )
                      throw new APIError('FORBIDDEN');
                  },
                  afterCreateOrganization: async ({
                    organization,
                    member,
                    user,
                  }) => {
                    await activity(
                      organization.id,
                      user.id,
                      MemberActivityAction.JOINED,
                      organization.name,
                      member.id,
                    );
                  },
                  afterAddMember: async ({ organization, member, user }) => {
                    await activity(
                      organization.id,
                      user.id,
                      MemberActivityAction.JOINED,
                      organization.name,
                      member.id,
                    );
                  },
                  afterAcceptInvitation: async ({
                    organization,
                    member,
                    user,
                  }) => {
                    await activity(
                      organization.id,
                      user.id,
                      MemberActivityAction.JOINED,
                      organization.name,
                      member.id,
                    );
                  },
                  afterUpdateMemberRole: async ({
                    organization,
                    member,
                    user,
                    previousRole,
                  }) => {
                    if (member.role !== previousRole)
                      await activity(
                        organization.id,
                        user.id,
                        MemberActivityAction.ROLE_CHANGED,
                        member.role,
                        member.id,
                      );
                  },
                  afterRemoveMember: async ({ organization, member, user }) => {
                    await activity(
                      organization.id,
                      user.id,
                      MemberActivityAction.REMOVED,
                      organization.name,
                      member.id,
                    );
                  },
                  afterCreateInvitation: async ({
                    organization,
                    invitation,
                    inviter,
                  }) => {
                    await activity(
                      organization.id,
                      inviter.id,
                      MemberActivityAction.INVITED,
                      invitation.email,
                      invitation.id,
                    );
                  },
                  afterCancelInvitation: async ({
                    organization,
                    invitation,
                    cancelledBy,
                  }) => {
                    await activity(
                      organization.id,
                      cancelledBy.id,
                      MemberActivityAction.INVITATION_CANCELED,
                      invitation.email,
                      invitation.id,
                    );
                  },
                  beforeCreateOrganization: async ({ organization }) => {
                    const result =
                      organizationSettingsSchema.safeParse(organization);
                    if (!result.success)
                      throw new APIError('BAD_REQUEST', {
                        message: result.error.issues[0].message,
                      });
                  },
                  beforeUpdateOrganization: async ({ organization }) => {
                    if (
                      ['name', 'slug', 'country', 'defaultVatRate'].some(
                        (key) => Object.hasOwn(organization, key),
                      )
                    )
                      throw new APIError('BAD_REQUEST', {
                        message:
                          'Save these fields through the versioned organization profile.',
                      });
                  },
                },
                ac: organizationAccess,
                roles: {
                  [OrgRole.OWNER]: organizationOwner,
                  [OrgRole.ADMIN]: organizationAdmin,
                  [OrgRole.MEMBER]: organizationMember,
                },
                async sendInvitationEmail(data) {
                  const messages = await emailMessages(data.email);
                  const href = invitationOrigin + '/auth/invitation/' + data.id;
                  const mail = {
                    to: data.email,
                    subject:
                      messages.inviteSubject + ': ' + data.organization.name,
                    text: messages.inviteText + ' ' + href,
                  };
                  await emailNotifications.send(mail);
                },
                creatorRole: OrgRole.OWNER,
                disableOrganizationDeletion: true,
                cancelPendingInvitationsOnReInvite: true,
                membershipLimit: 100,
                membershipRequestLimit: 5,
              }),
            ],
          }),
        };
        options.auth = rateLimit.withAuthHandler(options.auth);
        return options;
      },
    }),
  ],
  providers: [
    JoinService,
    ActiveOrganizationGuard,
    OrganizationIdentitiesRepository,
    { provide: AUTH_ACCESS, useExisting: AuthAccessRepository },
    { provide: ORGANIZATION_MEMBERSHIPS, useExisting: AuthAccessRepository },
    {
      provide: ORGANIZATION_IDENTITIES,
      useExisting: OrganizationIdentitiesRepository,
    },
  ],
  exports: [
    BetterAuthModule,
    ActiveOrganizationGuard,
    ORGANIZATION_IDENTITIES,
    ORGANIZATION_MEMBERSHIPS,
    AUTH_ACCESS,
  ],
})
export class AuthModule {}
