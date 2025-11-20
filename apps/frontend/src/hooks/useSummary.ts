import { useCallback, useEffect, useState } from "react";
import { api } from "../lib/api";
import { getToken, onTokenChange } from "../lib/auth";
import type { Summary } from "../types";

export function useSummary() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      if (!getToken()) {
        setSummary(null);
        setError("Please sign in to see your summary.");
        return;
      }
      const res = await api.summary();
      setSummary(res.data ?? null);
      setError(null);
    } catch (err: any) {
      setError(err?.message ?? "Failed to fetch summary");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    const unsub = onTokenChange((t) => {
      if (t) refresh();
      else setSummary(null);
    });
    return unsub;
  }, [refresh]);

  return { summary, loading, error, refresh };
}
