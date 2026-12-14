export function invitationPath(id: string | null | undefined) {
  if (!id || !/^[A-Za-z0-9_-]+$/.test(id)) {
    return null;
  }

  return `/auth/invitation/${id}`;
}
