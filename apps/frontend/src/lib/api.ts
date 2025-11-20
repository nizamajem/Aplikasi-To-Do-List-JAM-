import type {
  ApiResponse,
  AuthPayload,
  Todo,
  StickyNote,
  CalendarEvent,
} from "../types";
import { getToken } from "./auth";

const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:3000").replace(
  /\/$/,
  ""
);

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const res = await fetch(`${API_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(getToken() ? { Authorization: `Bearer ${getToken()}` } : {}),
      ...(options.headers ?? {}),
    },
    ...options,
  });

  const json = (await res.json()) as ApiResponse<T>;

  if (!res.ok || !json.success) {
    throw new Error(json.message || "Request failed");
  }

  return json;
}

export const api = {
  listTodos: () => request<Todo[]>("/todos"),
  getTodo: (id: number) => request<Todo>(`/todos/${id}`),
  createTodo: (title: string, due_at?: string | null, category?: string) =>
    request<Todo>("/todos", {
      method: "POST",
      body: JSON.stringify({ title, due_at, category }),
    }),
  updateTodo: (id: number, data: Partial<Todo>) =>
    request<Todo>(`/todos/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  deleteTodo: (id: number) =>
    request<null>(`/todos/${id}`, {
      method: "DELETE",
    }),
  listNotes: () => request<StickyNote[]>("/notes"),
  createNote: (payload: Pick<StickyNote, "title" | "body" | "color">) =>
    request<StickyNote>("/notes", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateNote: (id: number, payload: Partial<Pick<StickyNote, "title" | "body" | "color">>) =>
    request<StickyNote>(`/notes/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  deleteNote: (id: number) =>
    request<null>(`/notes/${id}`, {
      method: "DELETE",
    }),
  listEvents: () => request<CalendarEvent[]>("/events"),
  createEvent: (payload: Pick<CalendarEvent, "title" | "start_at" | "end_at" | "color">) =>
    request<CalendarEvent>("/events", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateEvent: (
    id: number,
    payload: Partial<Pick<CalendarEvent, "title" | "start_at" | "end_at" | "color">>
  ) =>
    request<CalendarEvent>(`/events/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  deleteEvent: (id: number) =>
    request<null>(`/events/${id}`, {
      method: "DELETE",
    }),
  summary: () => request<import("../types").Summary>("/summary"),
  login: (email: string, password: string) =>
    request<AuthPayload>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  signup: (email: string, password: string, name?: string) =>
    request<AuthPayload>("/auth/signup", {
      method: "POST",
      body: JSON.stringify({ email, password, name }),
    }),
};
