import { useCallback, useEffect, useState } from "react";
import { api } from "../lib/api";
import { getToken, onTokenChange } from "../lib/auth";
import type { Todo } from "../types";

export function useTodos() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(getToken());

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      if (!getToken()) {
        setTodos([]);
        setError("Please sign in to see your tasks.");
        return;
      }
      const res = await api.listTodos();
      setTodos(res.data ?? []);
      setError(null);
    } catch (err: any) {
      setError(err?.message ?? "Failed to fetch todos");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    const unsubscribe = onTokenChange((next) => {
      setToken(next);
      if (next) {
        refresh();
      } else {
        setTodos([]);
      }
    });
    return unsubscribe;
  }, [refresh]);

  const createTodo = useCallback(async (title: string, due_at?: string | null, category?: string) => {
    if (!title.trim()) {
      setError("Title is required");
      return;
    }
    try {
      setBusyId(-1);
      const res = await api.createTodo(title.trim(), due_at, category);
      if (res.data) {
        setTodos((prev) => [res.data!, ...prev]);
        setError(null);
      }
    } catch (err: any) {
      setError(err?.message ?? "Failed to create todo");
    } finally {
      setBusyId(null);
    }
  }, []);

  const updateTodoTitle = useCallback(
    async (id: number, title: string, due_at?: string | null, category?: string) => {
      if (!title.trim()) {
        setError("Title is required");
        return;
      }
      setBusyId(id);
      try {
        const res = await api.updateTodo(id, { title: title.trim(), due_at, category });
        if (res.data) {
          setTodos((prev) => prev.map((t) => (t.id === id ? res.data! : t)));
          setError(null);
        }
      } catch (err: any) {
        setError(err?.message ?? "Failed to update todo");
      } finally {
        setBusyId(null);
      }
    },
    []
  );

  const toggleTodo = useCallback(
    async (item: Todo) => {
      setBusyId(item.id);
      try {
        const res = await api.updateTodo(item.id, {
          title: item.title,
          completed: !item.completed,
        });
        if (res.data) {
          setTodos((prev) =>
            prev.map((t) => (t.id === item.id ? res.data! : t))
          );
        }
      } finally {
        setBusyId(null);
      }
    },
    []
  );

  const removeTodo = useCallback(async (id: number) => {
    setBusyId(id);
    try {
      await api.deleteTodo(id);
      setTodos((prev) => prev.filter((t) => t.id !== id));
    } finally {
      setBusyId(null);
    }
  }, []);

  return {
    todos,
    loading,
    error,
    busyId,
    refresh,
    createTodo,
    updateTodoTitle,
    toggleTodo,
    removeTodo,
  };
}
