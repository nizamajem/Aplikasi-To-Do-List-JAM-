export interface StickyNote {
  id: number;
  title: string;
  body?: string | null;
  color: string;
  user_id?: number;
  created_at?: string;
}
