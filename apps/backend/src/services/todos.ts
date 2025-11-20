import { query } from "../db";
import type { Todo } from "../types/todo";

export async function listTodos(userId: number): Promise<Todo[]> {
  const result = await query<Todo>(
    "SELECT id, title, completed, completed_at, due_at, category, created_at, user_id FROM todos WHERE user_id = $1 ORDER BY created_at DESC",
    [userId]
  );
  return result.rows;
}

export async function getTodo(userId: number, id: number): Promise<Todo | null> {
  const result = await query<Todo>(
    "SELECT id, title, completed, completed_at, due_at, category, created_at, user_id FROM todos WHERE id = $1 AND user_id = $2",
    [id, userId]
  );
  return result.rows[0] ?? null;
}

export async function createTodo(
  userId: number,
  title: string,
  dueAt?: string | null,
  category?: string
): Promise<Todo> {
  const result = await query<Todo>(
    "INSERT INTO todos (title, completed, completed_at, due_at, category, user_id) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, title, completed, completed_at, due_at, category, created_at, user_id",
    [title, false, null, dueAt ?? null, category ?? "general", userId]
  );

  return result.rows[0];
}

export async function updateTodo(
  userId: number,
  id: number,
  data: Partial<Todo>
): Promise<Todo | null> {
  const existing = await getTodo(userId, id);
  if (!existing) return null;

  const nextTitle = data.title?.trim() || existing.title;
  const nextCompleted =
    typeof data.completed === "boolean" ? data.completed : existing.completed;
  const nextCompletedAt =
    typeof data.completed === "boolean"
      ? data.completed
        ? new Date()
        : null
      : existing.completed_at ?? null;

  const nextDueAt =
    data.due_at !== undefined ? data.due_at ?? null : existing.due_at ?? null;
  const nextCategory = data.category?.trim() || existing.category || "general";

  const result = await query<Todo>(
    "UPDATE todos SET title = $1, completed = $2, completed_at = $3, due_at = $4, category = $5 WHERE id = $6 AND user_id = $7 RETURNING id, title, completed, completed_at, due_at, category, created_at, user_id",
    [nextTitle, nextCompleted, nextCompletedAt, nextDueAt, nextCategory, id, userId]
  );

  return result.rows[0] ?? null;
}

export async function deleteTodo(userId: number, id: number): Promise<boolean> {
  const result = await query("DELETE FROM todos WHERE id = $1 AND user_id = $2 RETURNING id", [
    id,
    userId,
  ]);
  return result.rowCount > 0;
}
