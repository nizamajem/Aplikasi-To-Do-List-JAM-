import { query } from "../db";
import type { StickyNote } from "../types/note";

export async function listNotes(userId: number): Promise<StickyNote[]> {
  const result = await query<StickyNote>(
    "SELECT id, title, body, color, user_id, created_at FROM sticky_notes WHERE user_id = $1 ORDER BY created_at DESC",
    [userId]
  );
  return result.rows;
}

export async function createNote(
  userId: number,
  payload: Pick<StickyNote, "title" | "body" | "color">
): Promise<StickyNote> {
  const result = await query<StickyNote>(
    "INSERT INTO sticky_notes (title, body, color, user_id) VALUES ($1, $2, $3, $4) RETURNING id, title, body, color, user_id, created_at",
    [payload.title, payload.body ?? null, payload.color, userId]
  );
  return result.rows[0];
}

export async function updateNote(
  userId: number,
  id: number,
  payload: Partial<Pick<StickyNote, "title" | "body" | "color">>
): Promise<StickyNote | null> {
  const existing = await query<StickyNote>(
    "SELECT id, title, body, color FROM sticky_notes WHERE id = $1 AND user_id = $2",
    [id, userId]
  );
  if (!existing.rowCount) return null;
  const note = existing.rows[0];
  const nextTitle = payload.title?.trim() || note.title;
  const nextBody = payload.body ?? note.body;
  const nextColor = payload.color ?? note.color;

  const result = await query<StickyNote>(
    "UPDATE sticky_notes SET title = $1, body = $2, color = $3 WHERE id = $4 AND user_id = $5 RETURNING id, title, body, color, user_id, created_at",
    [nextTitle, nextBody, nextColor, id, userId]
  );
  return result.rows[0] ?? null;
}

export async function deleteNote(userId: number, id: number): Promise<boolean> {
  const result = await query("DELETE FROM sticky_notes WHERE id = $1 AND user_id = $2", [
    id,
    userId,
  ]);
  return result.rowCount > 0;
}
