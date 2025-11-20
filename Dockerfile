FROM oven/bun:1.1.3 AS base
WORKDIR /app

# copy monorepo manifest
COPY package.json bun.lock ./
COPY apps/backend/package.json apps/backend/package.json
COPY apps/frontend/package.json apps/frontend/package.json

RUN bun install --frozen-lockfile

# backend build (Bun + TS)
FROM base AS backend
WORKDIR /app/apps/backend
COPY apps/backend ./
RUN bun install --frozen-lockfile

# frontend install (for expo web build)
FROM base AS frontend
WORKDIR /app/apps/frontend
COPY apps/frontend ./
RUN bun install --frozen-lockfile

# simple backend runtime
FROM oven/bun:1.1.3 AS runtime
WORKDIR /app
COPY --from=backend /app/apps/backend /app/apps/backend
COPY --from=base /app/package.json /app/bun.lock ./

ENV NODE_ENV=production
WORKDIR /app/apps/backend
CMD ["bun", "run", "src/index.ts"]
