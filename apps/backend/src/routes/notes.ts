import { badRequest, jsonResponse, methodNotAllowed, notFound, serverError } from "../utils/http";
import { requireAuth } from "../utils/auth";
import { createNote, deleteNote, listNotes, updateNote } from "../services/notes";
import type { StickyNote } from "../types/note";

export async function notesRouter(req: Request, url: URL): Promise<Response> {
  const method = req.method.toUpperCase();
  const segments = url.pathname.split("/").filter(Boolean); // ["notes", "{id}?"]
  const hasId = segments.length === 2;
  const id = hasId ? Number(segments[1]) : null;

  const auth = await requireAuth(req);
  if (!auth.authorized) return auth.response;

  if (hasId && (!id || Number.isNaN(id))) {
    return badRequest("Invalid note id");
  }

  try {
    if (method === "GET" && !hasId) {
      const notes = await listNotes(auth.userId);
      return jsonResponse(200, { success: true, data: notes, message: "Notes fetched" });
    }

    if (method === "POST" && !hasId) {
      const body = (await req.json()) as Partial<StickyNote>;
      const title = body.title?.trim();
      if (!title) return badRequest("Title is required");
      const color = body.color?.trim() || "#fef9c3";
      const note = await createNote(auth.userId, {
        title,
        body: body.body ?? null,
        color,
      });
      return jsonResponse(201, { success: true, data: note, message: "Note created" });
    }

    if (method === "PUT" && hasId) {
      const body = (await req.json()) as Partial<StickyNote>;
      const updated = await updateNote(auth.userId, id!, body);
      if (!updated) return notFound("Note not found");
      return jsonResponse(200, { success: true, data: updated, message: "Note updated" });
    }

    if (method === "DELETE" && hasId) {
      const removed = await deleteNote(auth.userId, id!);
      if (!removed) return notFound("Note not found");
      return jsonResponse(200, { success: true, message: "Note deleted" });
    }

    return methodNotAllowed();
  } catch (error) {
    console.error("Notes route error:", error);
    return serverError();
  }
}
