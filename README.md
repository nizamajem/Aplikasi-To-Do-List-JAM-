# JAM To-Do Monorepo

Mini productivity suite built with Expo (frontend) and Bun + Postgres (backend). Features todos with categories/due dates, sticky wall, calendar, and a summarization view with task analytics.

## Stack
- Frontend: Expo + React Native (web), Expo Router.
- Backend: Bun, TypeScript, PostgreSQL, pg.
- Auth: JWT.
- Packaging: Bun workspaces, Dockerfile for backend runtime.

## Getting Started
Prereqs: Bun >= 1.1, Node 18+, PostgreSQL.

```bash
# install deps
bun install

# backend env
cp apps/backend/.env.example apps/backend/.env  # edit if needed

# frontend env
cp apps/frontend/.env.example apps/frontend/.env  # set EXPO_PUBLIC_API_URL
```

### Database
Create a Postgres DB and user (see `apps/backend/.env`). Schema is auto-created on backend start; optional SQL: `sql/schema.sql`. Seed example user/tasks: `sql/seed.sql`.

### Run backend
```bash
cd apps/backend
bun run src/index.ts
```

### Run frontend (web)
```bash
cd apps/frontend
EXPO_PUBLIC_API_URL=http://localhost:3000 bun run dev
# open http://localhost:8081
```

## Docker (backend)
The Dockerfile builds dependencies and runs the backend service.
```bash
docker build -t jam-backend .
docker run -p 3000:3000 --env-file apps/backend/.env jam-backend
```

## Docker Compose (backend + Postgres)
Use the included `docker-compose.yml` to spin up Postgres and the backend together (frontend still runs via Expo).
```bash
# ensure apps/backend/.env exists (can copy from apps/backend/.env.example)
docker-compose up --build
# backend available on http://localhost:3003, Postgres on localhost:5432
```

## Features
- **Auth**: signup/login with JWT (email/password).
- **Todos**: create/edit/delete, due date/time pickers, categories (work, sport, me time, etc.), completion state, per-user data in Postgres.
- **Sticky Wall**: colorful notes, choose color, edit/delete.
- **Calendar**: events with start/end + color.
- **Summarization**: analytics per user (total/completed/pending + category breakdown).

## Paths
- Frontend: `apps/frontend/app` (screens), `apps/frontend/src` (components, hooks, lib).
- Backend: `apps/backend/src` (routes, services, utils), `sql/` (schema/seed).

## Notes
- Ensure backend and frontend agree on `PORT` and `EXPO_PUBLIC_API_URL`.
- JWT secret set in `apps/backend/.env` (`JWT_SECRET`).
- If ports are busy, update envs accordingly.
