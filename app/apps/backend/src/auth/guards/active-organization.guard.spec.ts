import type { ExecutionContext } from '@nestjs/common';
import { ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { randomUUIDv7 } from 'node:crypto';
import type { AuthenticatedRequest } from '../interfaces/authenticated-request.interface.js';
import {
  OrganizationAuthorization,
  OrgRole,
} from '../types/auth-role.types.js';
import { ActiveOrganizationGuard } from './active-organization.guard.js';

function setup(session: AuthenticatedRequest['session'], roles?: OrgRole[]) {
  const findFirst = vi
    .fn()
    .mockResolvedValue({ id: randomUUIDv7(), role: OrgRole.MEMBER });
  const guard = new ActiveOrganizationGuard(
    {
      membership: findFirst,
    },
    new Reflector(),
  );
  const request: AuthenticatedRequest = { session } as AuthenticatedRequest;
  const handler = () => {};
  class Endpoint {}
  if (roles)
    Reflect.defineMetadata(
      OrganizationAuthorization.ROLES_METADATA,
      roles,
      handler,
    );
  const context = {
    switchToHttp: () => ({ getRequest: () => request }),
    getHandler: () => handler,
    getClass: () => Endpoint,
  } as unknown as ExecutionContext;
  return { findFirst, request, check: () => guard.canActivate(context) };
}
function session(organizationId: string | null = randomUUIDv7()) {
  return {
    user: { id: randomUUIDv7() },
    session: { activeOrganizationId: organizationId },
  } as NonNullable<AuthenticatedRequest['session']>;
}

describe(ActiveOrganizationGuard.name, () => {
  it('rejects unauthenticated requests before querying membership', async () => {
    const guard = setup(null);
    await expect(guard.check()).rejects.toBeInstanceOf(UnauthorizedException);
    expect(guard.findFirst).not.toHaveBeenCalled();
  });
  it('requires an organization selection before querying membership', async () => {
    const guard = setup(session(null));
    await expect(guard.check()).rejects.toBeInstanceOf(ForbiddenException);
    expect(guard.findFirst).not.toHaveBeenCalled();
  });
  it('allows an authenticated current member without requiring a management role', async () => {
    const current = session();
    const guard = setup(current);
    await expect(guard.check()).resolves.toBe(true);
    expect(guard.findFirst).toHaveBeenCalledTimes(1);
    expect(guard.request.organizationActor).toEqual({
      organizationId: current.session.activeOrganizationId,
      userId: current.user.id,
      role: OrgRole.MEMBER,
    });
  });
  it('rejects stale organization selections when membership no longer exists', async () => {
    const guard = setup(session());
    guard.findFirst.mockResolvedValue(undefined);
    await expect(guard.check()).rejects.toBeInstanceOf(ForbiddenException);
  });
  it('fails closed when current membership cannot be verified', async () => {
    const guard = setup(session());
    guard.findFirst.mockRejectedValue(new Error('Database unavailable'));
    await expect(guard.check()).rejects.toThrow('Database unavailable');
  });
  it('checks management roles from the same membership read', async () => {
    const guard = setup(session(), [OrgRole.OWNER, OrgRole.ADMIN]);
    guard.findFirst.mockResolvedValue({
      id: randomUUIDv7(),
      role: 'member, admin',
    });
    await expect(guard.check()).resolves.toBe(true);
    expect(guard.findFirst).toHaveBeenCalledTimes(1);
    expect(guard.request.organizationActor?.role).toBe('member, admin');
  });
  it('rejects non-management members without publishing a validated context', async () => {
    const guard = setup(session(), [OrgRole.OWNER, OrgRole.ADMIN]);
    await expect(guard.check()).rejects.toBeInstanceOf(ForbiddenException);
    expect(guard.findFirst).toHaveBeenCalledTimes(1);
    expect(guard.request.organizationActor).toBeUndefined();
  });
  it('allows current members when the role list is empty', async () => {
    const guard = setup(session(), []);
    await expect(guard.check()).resolves.toBe(true);
    expect(guard.findFirst).toHaveBeenCalledTimes(1);
  });
});
