export interface JobHandler {
  (payload: Record<string, unknown>, eventId: string): Promise<void>;
}
