import {
  type CanActivate,
  type ExecutionContext,
  ForbiddenException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ORGANIZATION_MEMBERSHIPS } from '../auth.tokens.js';
import type { OrganizationMemberships } from '../interfaces/organization-memberships.interface.js';
import type { AuthenticatedRequest } from '../interfaces/authenticated-request.interface.js';
import {
  OrganizationAuthorization,
  type OrgRole,
} from '../types/auth-role.types.js';

@Injectable()
export class ActiveOrganizationGuard implements CanActivate {
  constructor(
    @Inject(ORGANIZATION_MEMBERSHIPS)
    private readonly access: Pick<OrganizationMemberships, 'membership'>,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // The global Better Auth guard authenticates the request first. Organization
    // selection in a cached session is not proof of current membership.
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const { session } = request;
    if (!session) throw new UnauthorizedException();
    const organizationId = session.session.activeOrganizationId;
    if (!organizationId)
      throw new ForbiddenException('Select an active organization first.');
    const member = await this.access.membership(
      organizationId,
      session.user.id,
      session.session.id,
    );
    if (!member)
      throw new ForbiddenException(
        'You are not a member of the active organization.',
      );
    const roles = this.reflector.getAllAndOverride<OrgRole[]>(
      OrganizationAuthorization.ROLES_METADATA,
      [context.getHandler(), context.getClass()],
    );
    const memberRoles = member.role.split(',').map((role) => role.trim());
    if (roles?.length && !roles.some((role) => memberRoles.includes(role)))
      throw new ForbiddenException(
        'Your organization role does not allow this action.',
      );
    request.organizationActor = {
      organizationId,
      userId: session.user.id,
      role: member.role,
    };
    return true;
  }
}
