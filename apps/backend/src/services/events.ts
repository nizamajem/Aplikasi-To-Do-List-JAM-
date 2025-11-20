import { query } from "../db";
import type { CalendarEvent } from "../types/event";

export async function listEvents(userId: number): Promise<CalendarEvent[]> {
  const result = await query<CalendarEvent>(
    "SELECT id, title, start_at, end_at, color, user_id, created_at FROM calendar_events WHERE user_id = $1 ORDER BY start_at ASC",
    [userId]
  );
  return result.rows;
}

export async function createEvent(
  userId: number,
  payload: Pick<CalendarEvent, "title" | "start_at" | "end_at" | "color">
): Promise<CalendarEvent> {
  const result = await query<CalendarEvent>(
    "INSERT INTO calendar_events (title, start_at, end_at, color, user_id) VALUES ($1, $2, $3, $4, $5) RETURNING id, title, start_at, end_at, color, user_id, created_at",
    [payload.title, payload.start_at, payload.end_at, payload.color, userId]
  );
  return result.rows[0];
}

export async function updateEvent(
  userId: number,
  id: number,
  payload: Partial<Pick<CalendarEvent, "title" | "start_at" | "end_at" | "color">>
): Promise<CalendarEvent | null> {
  const existing = await query<CalendarEvent>(
    "SELECT id, title, start_at, end_at, color FROM calendar_events WHERE id = $1 AND user_id = $2",
    [id, userId]
  );
  if (!existing.rowCount) return null;
  const evt = existing.rows[0];
  const nextTitle = payload.title?.trim() || evt.title;
  const nextStart = payload.start_at ?? evt.start_at;
  const nextEnd = payload.end_at ?? evt.end_at;
  const nextColor = payload.color ?? evt.color;

  const result = await query<CalendarEvent>(
    "UPDATE calendar_events SET title = $1, start_at = $2, end_at = $3, color = $4 WHERE id = $5 AND user_id = $6 RETURNING id, title, start_at, end_at, color, user_id, created_at",
    [nextTitle, nextStart, nextEnd, nextColor, id, userId]
  );
  return result.rows[0] ?? null;
}

export async function deleteEvent(userId: number, id: number): Promise<boolean> {
  const result = await query("DELETE FROM calendar_events WHERE id = $1 AND user_id = $2", [
    id,
    userId,
  ]);
  return result.rowCount > 0;
}
