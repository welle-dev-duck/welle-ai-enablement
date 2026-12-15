import { Injectable } from '@nestjs/common';
import { and, eq, gt } from 'drizzle-orm';
import { randomUUIDv7 } from 'node:crypto';
import type { AppTransaction } from '../../database/types/database.types.js';
import {
  user,
  session,
  invitation as invite,
  memberActivity,
} from '../models/auth.schema.js';
import { MemberActivityAction } from '../types/member-activity.types.js';
@Injectable()
export class InvitationRepository {
  async issue(
    tx: AppTransaction,
    organizationId: string,
    inviterId: string,
    email: string,
    role: string,
  ) {
    const [pending] = await tx
      .select()
      .from(invite)
      .where(
        and(
          eq(invite.organizationId, organizationId),
          eq(invite.email, email),
          eq(invite.status, 'pending'),
          gt(invite.expiresAt, new Date()),
        ),
      )
      .for('update');
    if (pending) return { row: pending, fresh: false };
    const [row] = await tx
      .insert(invite)
      .values({
        id: randomUUIDv7(),
        email,
        role,
        organizationId,
        inviterId,
        expiresAt: new Date(Date.now() + 48 * 60 * 60 * 1000),
      })
      .returning();
    await tx.insert(memberActivity).values({
      id: randomUUIDv7(),
      organizationId,
      userId: inviterId,
      action: MemberActivityAction.INVITED,
      target: email,
      targetId: row.id,
    });
    return { row, fresh: true };
  }

  async destination(tx: AppTransaction, id: string) {
    const [row] = await tx
      .select({ organizationId: invite.organizationId })
      .from(invite)
      .where(eq(invite.id, id));
    return row?.organizationId;
  }

  async take(
    tx: AppTransaction,
    id: string,
    organizationId: string,
    userId: string,
    sessionId: string,
  ) {
    const [recipient] = await tx
      .select({ email: user.email })
      .from(user)
      .where(and(eq(user.id, userId), eq(user.emailVerified, true)))
      .for('update');
    if (!recipient) return;
    const [row] = await tx
      .update(invite)
      .set({ status: 'accepted' })
      .where(
        and(
          eq(invite.id, id),
          eq(invite.organizationId, organizationId),
          eq(invite.email, recipient.email),
          eq(invite.status, 'pending'),
          gt(invite.expiresAt, new Date()),
        ),
      )
      .returning();
    if (!row) return;
    const active = await tx
      .update(session)
      .set({ activeOrganizationId: organizationId })
      .where(
        and(
          eq(session.id, sessionId),
          eq(session.userId, userId),
          gt(session.expiresAt, new Date()),
        ),
      )
      .returning({ id: session.id });
    return active.length ? row : undefined;
  }
}
