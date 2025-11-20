export interface Todo {
  id: number;
  title: string;
  completed: boolean;
  user_id?: number;
  created_at?: string;
  completed_at?: string | null;
  due_at?: string | null;
  category?: string;
}
