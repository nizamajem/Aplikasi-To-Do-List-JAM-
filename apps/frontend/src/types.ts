export type ApiResponse<T> = {
  success: boolean;
  message?: string;
  data?: T;
};

export type Todo = {
  id: number;
  title: string;
  completed: boolean;
  created_at?: string;
  completed_at?: string | null;
  due_at?: string | null;
  category?: string;
};

export type User = {
  id: number;
  email: string;
  name?: string;
};

export type AuthPayload = {
  token: string;
  user: User;
};

export type StickyNote = {
  id: number;
  title: string;
  body?: string | null;
  color: string;
  created_at?: string;
};

export type CalendarEvent = {
  id: number;
  title: string;
  start_at: string;
  end_at: string;
  color: string;
  created_at?: string;
};

export type SummaryCategory = {
  category: string;
  total: number;
  completed: number;
};

export type Summary = {
  total: number;
  completed: number;
  pending: number;
  completion_rate: number;
  categories: SummaryCategory[];
};
