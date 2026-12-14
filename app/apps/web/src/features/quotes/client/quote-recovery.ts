export function quoteRecoveryKey(
  userId: string,
  organizationId: string,
  id: string,
) {
  return `welle:quote:${userId}:${organizationId}:${id}`;
}

export function readQuoteRecovery(key: string) {
  return localStorage.getItem(key);
}

export function clearQuoteRecovery(key: string) {
  try {
    localStorage.removeItem(key);
  } catch {
    // The browser may have disabled local storage.
  }
}
