import { jsonResponse, methodNotAllowed, serverError } from "../utils/http";
import { requireAuth } from "../utils/auth";
import type { Summary } from "../types/summary";
import { query } from "../db";

export async function summaryRouter(req: Request): Promise<Response> {
  const method = req.method.toUpperCase();
  if (method !== "GET") return methodNotAllowed();

  const auth = await requireAuth(req);
  if (!auth.authorized) return auth.response;

  try {
    const overallResult = await query<{
      total: string;
      completed: string;
      pending: string;
      completion_rate: string;
    }>(
      `SELECT
         COUNT(*)::int AS total,
         SUM(CASE WHEN completed THEN 1 ELSE 0 END)::int AS completed,
         SUM(CASE WHEN completed THEN 0 ELSE 1 END)::int AS pending,
         COALESCE(ROUND(100.0 * SUM(CASE WHEN completed THEN 1 ELSE 0 END) / NULLIF(COUNT(*),0), 2), 0)::float AS completion_rate
       FROM todos
       WHERE user_id = $1`,
      [auth.userId]
    );

    const categoryResult = await query<{
      category: string;
      total: string;
      completed: string;
    }>(
      `SELECT
         COALESCE(category, 'general') AS category,
         COUNT(*)::int AS total,
         SUM(CASE WHEN completed THEN 1 ELSE 0 END)::int AS completed
       FROM todos
       WHERE user_id = $1
       GROUP BY COALESCE(category, 'general')
       ORDER BY total DESC`,
      [auth.userId]
    );

    const overall = overallResult.rows[0] ?? {
      total: "0",
      completed: "0",
      pending: "0",
      completion_rate: "0",
    };

    const summary: Summary = {
      total: Number(overall.total),
      completed: Number(overall.completed),
      pending: Number(overall.pending),
      completion_rate: Number(overall.completion_rate),
      categories: categoryResult.rows.map((r) => ({
        category: r.category,
        total: Number(r.total),
        completed: Number(r.completed),
      })),
    };

    return jsonResponse(200, { success: true, data: summary, message: "Summary fetched" });
  } catch (error) {
    console.error("Summary route error:", error);
    return serverError();
  }
}
