import { useCallback, useEffect, useState } from "react";
import { api } from "../lib/api";
import { getToken, onTokenChange } from "../lib/auth";
import type { StickyNote } from "../types";

export function useNotes() {
  const [notes, setNotes] = useState<StickyNote[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      if (!getToken()) {
        setNotes([]);
        setError("Please sign in to see your notes.");
        return;
      }
      const res = await api.listNotes();
      setNotes(res.data ?? []);
      setError(null);
    } catch (err: any) {
      setError(err?.message ?? "Failed to fetch notes");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    const unsub = onTokenChange((t) => {
      if (t) refresh();
      else setNotes([]);
    });
    return unsub;
  }, [refresh]);

  const createNote = useCallback(
    async (payload: Pick<StickyNote, "title" | "body" | "color">) => {
      try {
        setBusyId(-1);
        const res = await api.createNote(payload);
        if (res.data) {
          setNotes((prev) => [res.data!, ...prev]);
          setError(null);
        }
      } catch (err: any) {
        setError(err?.message ?? "Failed to create note");
      } finally {
        setBusyId(null);
      }
    },
    []
  );

  const deleteNote = useCallback(async (id: number) => {
    setBusyId(id);
    try {
      await api.deleteNote(id);
      setNotes((prev) => prev.filter((n) => n.id !== id));
    } catch (err: any) {
      setError(err?.message ?? "Failed to delete note");
    } finally {
      setBusyId(null);
    }
  }, []);

  const updateNote = useCallback(
    async (id: number, payload: Partial<Pick<StickyNote, "title" | "body" | "color">>) => {
      setBusyId(id);
      try {
        const res = await api.updateNote(id, payload);
        if (res.data) {
          setNotes((prev) => prev.map((n) => (n.id === id ? res.data! : n)));
          setError(null);
        }
      } catch (err: any) {
        setError(err?.message ?? "Failed to update note");
      } finally {
        setBusyId(null);
      }
    },
    []
  );

  return { notes, loading, error, busyId, refresh, createNote, updateNote, deleteNote };
}
