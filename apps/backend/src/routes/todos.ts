import {
  badRequest,
  jsonResponse,
  methodNotAllowed,
  notFound,
  serverError,
} from "../utils/http";
import { createTodo, deleteTodo, getTodo, listTodos, updateTodo } from "../services/todos";
import type { Todo } from "../types/todo";
import { requireAuth } from "../utils/auth";

export async function todosRouter(req: Request, url: URL): Promise<Response> {
  const method = req.method.toUpperCase();
  const segments = url.pathname.split("/").filter(Boolean); // ["todos", "{id}?"]
  const hasId = segments.length === 2;
  const id = hasId ? Number(segments[1]) : null;

  const auth = await requireAuth(req);
  if (!auth.authorized) return auth.response;

  if (hasId && (!id || Number.isNaN(id))) {
    return badRequest("Invalid todo id");
  }

  try {
    if (method === "GET" && !hasId) {
      const todos = await listTodos(auth.userId);
      return jsonResponse(200, { success: true, data: todos, message: "Todos fetched" });
    }

    if (method === "GET" && hasId) {
      const todo = await getTodo(auth.userId, id!);
      if (!todo) return notFound("Todo not found");
      return jsonResponse(200, { success: true, data: todo, message: "Todo fetched" });
    }

    if (method === "POST" && !hasId) {
      const body = (await req.json()) as Partial<Todo>;
      const title = body.title?.trim();
      if (!title) {
        return badRequest("Title is required");
      }

      const todo = await createTodo(auth.userId, title, body.due_at ?? null, body.category ?? "general");
      return jsonResponse(201, { success: true, data: todo, message: "Todo created" });
    }

    if (method === "PUT" && hasId) {
      const body = (await req.json()) as Partial<Todo>;
      const updated = await updateTodo(auth.userId, id!, body);
      if (!updated) return notFound("Todo not found");
      return jsonResponse(200, { success: true, data: updated, message: "Todo updated" });
    }

    if (method === "DELETE" && hasId) {
      const removed = await deleteTodo(auth.userId, id!);
      if (!removed) return notFound("Todo not found");
      return jsonResponse(200, { success: true, message: "Todo deleted" });
    }

    return methodNotAllowed();
  } catch (error) {
    console.error("Todo route error:", error);
    return serverError();
  }
}
