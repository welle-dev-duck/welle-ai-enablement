export const MemberActivityAction = {
  JOINED: 'member.joined',
  ROLE_CHANGED: 'member.role.changed',
  REMOVED: 'member.removed',
  INVITED: 'member.invited',
  INVITATION_CANCELED: 'invitation.canceled',
} as const;
export type MemberActivityAction =
  (typeof MemberActivityAction)[keyof typeof MemberActivityAction];
