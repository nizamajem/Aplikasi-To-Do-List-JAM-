import { useCallback, useEffect, useState } from "react";
import { api } from "../lib/api";
import { getToken, onTokenChange } from "../lib/auth";
import type { CalendarEvent } from "../types";

export function useEvents() {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      if (!getToken()) {
        setEvents([]);
        setError("Please sign in to see your calendar.");
        return;
      }
      const res = await api.listEvents();
      setEvents(res.data ?? []);
      setError(null);
    } catch (err: any) {
      setError(err?.message ?? "Failed to fetch events");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    const unsub = onTokenChange((t) => {
      if (t) refresh();
      else setEvents([]);
    });
    return unsub;
  }, [refresh]);

  const createEvent = useCallback(
    async (payload: Pick<CalendarEvent, "title" | "start_at" | "end_at" | "color">) => {
      try {
        setBusyId(-1);
        const res = await api.createEvent(payload);
        if (res.data) {
          setEvents((prev) => [res.data!, ...prev].sort((a, b) => a.start_at.localeCompare(b.start_at)));
          setError(null);
        }
      } catch (err: any) {
        setError(err?.message ?? "Failed to create event");
      } finally {
        setBusyId(null);
      }
    },
    []
  );

  const deleteEvent = useCallback(async (id: number) => {
    setBusyId(id);
    try {
      await api.deleteEvent(id);
      setEvents((prev) => prev.filter((e) => e.id !== id));
    } catch (err: any) {
      setError(err?.message ?? "Failed to delete event");
    } finally {
      setBusyId(null);
    }
  }, []);

  const updateEvent = useCallback(
    async (
      id: number,
      payload: Partial<Pick<CalendarEvent, "title" | "start_at" | "end_at" | "color">>
    ) => {
      setBusyId(id);
      try {
        const res = await api.updateEvent(id, payload);
        if (res.data) {
          setEvents((prev) =>
            [...prev.map((e) => (e.id === id ? res.data! : e))].sort((a, b) =>
              a.start_at.localeCompare(b.start_at)
            )
          );
          setError(null);
        }
      } catch (err: any) {
        setError(err?.message ?? "Failed to update event");
      } finally {
        setBusyId(null);
      }
    },
    []
  );

  return { events, loading, error, busyId, refresh, createEvent, updateEvent, deleteEvent };
}
