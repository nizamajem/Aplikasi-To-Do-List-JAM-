export interface CalendarEvent {
  id: number;
  title: string;
  start_at: string;
  end_at: string;
  color: string;
  user_id?: number;
  created_at?: string;
}
