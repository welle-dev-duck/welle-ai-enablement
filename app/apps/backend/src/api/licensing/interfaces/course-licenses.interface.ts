import type { AppTransaction } from '../../../database/types/database.types.js';
export interface CourseLicenses {
  complimentary(
    tx: AppTransaction,
    learnerId: string,
    course: string,
    grantedBy: string,
    reason: string,
  ): Promise<boolean>;
  supportClaims(
    userId: string,
  ): Promise<{ course: string; orderId: string | null; claimedAt: Date }[]>;
  capacities(
    ids: string[],
  ): Promise<{ id: string; remaining: number; disabled: boolean }[]>;
  replaceByOrder(
    tx: AppTransaction,
    id: string,
  ): Promise<{ link: string } | undefined>;
  teamClaims(
    tx: AppTransaction,
    teamId: string,
    people: string[],
    course?: string,
  ): Promise<{
    seats: { purchased: number; claimed: number; remaining: number };
    claims: { id: string; course: string; learnerId: string | null }[];
  }>;
  owns(
    learnerId: string,
    course: string,
    tx?: AppTransaction,
  ): Promise<boolean>;
}
