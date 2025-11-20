import { badRequest, jsonResponse, methodNotAllowed, notFound, serverError } from "../utils/http";
import { requireAuth } from "../utils/auth";
import { createEvent, deleteEvent, listEvents, updateEvent } from "../services/events";
import type { CalendarEvent } from "../types/event";

export async function eventsRouter(req: Request, url: URL): Promise<Response> {
  const method = req.method.toUpperCase();
  const segments = url.pathname.split("/").filter(Boolean); // ["events", "{id}?"]
  const hasId = segments.length === 2;
  const id = hasId ? Number(segments[1]) : null;

  const auth = await requireAuth(req);
  if (!auth.authorized) return auth.response;

  if (hasId && (!id || Number.isNaN(id))) {
    return badRequest("Invalid event id");
  }

  try {
    if (method === "GET" && !hasId) {
      const events = await listEvents(auth.userId);
      return jsonResponse(200, { success: true, data: events, message: "Events fetched" });
    }

    if (method === "POST" && !hasId) {
      const body = (await req.json()) as Partial<CalendarEvent>;
      const title = body.title?.trim();
      if (!title || !body.start_at || !body.end_at) {
        return badRequest("Title, start_at, and end_at are required");
      }
      const color = body.color?.trim() || "#d9f2f7";
      const event = await createEvent(auth.userId, {
        title,
        start_at: body.start_at,
        end_at: body.end_at,
        color,
      });
      return jsonResponse(201, { success: true, data: event, message: "Event created" });
    }

    if (method === "PUT" && hasId) {
      const body = (await req.json()) as Partial<CalendarEvent>;
      const updated = await updateEvent(auth.userId, id!, body);
      if (!updated) return notFound("Event not found");
      return jsonResponse(200, { success: true, data: updated, message: "Event updated" });
    }

    if (method === "DELETE" && hasId) {
      const removed = await deleteEvent(auth.userId, id!);
      if (!removed) return notFound("Event not found");
      return jsonResponse(200, { success: true, message: "Event deleted" });
    }

    return methodNotAllowed();
  } catch (error) {
    console.error("Events route error:", error);
    return serverError();
  }
}
