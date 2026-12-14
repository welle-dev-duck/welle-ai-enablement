export type MemberActivityRow = {
  id: string;
  action: string;
  target: string;
  quote_id: string | null;
  project_id: string | null;
  created_at: string | Date;
};
