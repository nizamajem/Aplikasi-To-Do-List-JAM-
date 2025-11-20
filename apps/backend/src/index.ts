import { todosRouter } from "./routes/todos";
import { authRouter } from "./routes/auth";
import { jsonResponse, noContent, serverError } from "./utils/http";
import { bootstrap } from "./bootstrap";
import { notesRouter } from "./routes/notes";
import { eventsRouter } from "./routes/events";
import { summaryRouter } from "./routes/summary";

const port = Number(process.env.PORT ?? 3000);

await bootstrap();

const server = Bun.serve({
  port,
  fetch: async (req) => {
    const url = new URL(req.url);

    if (req.method === "OPTIONS") {
      return noContent();
    }

    try {
      if (url.pathname.startsWith("/auth")) {
        return await authRouter(req, url);
      }
      if (url.pathname.startsWith("/todos")) {
        return await todosRouter(req, url);
      }
      if (url.pathname.startsWith("/notes")) {
        return await notesRouter(req, url);
      }
      if (url.pathname.startsWith("/events")) {
        return await eventsRouter(req, url);
      }
      if (url.pathname.startsWith("/summary")) {
        return await summaryRouter(req);
      }

      return jsonResponse(200, { success: true, message: "JAM To-Do API" });
    } catch (error) {
      console.error("Unexpected server error:", error);
      return serverError();
    }
  },
});

console.log(`Backend running on http://localhost:${server.port}`);
