FROM node:20-alpine

RUN apk add --no-cache wget && npm install -g pnpm@12.28.0

WORKDIR /app

# Manifests primeiro: o install só reexecuta quando dependências mudam.
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY contracts/package.json ./contracts/
COPY design-system/package.json ./design-system/
COPY frontend/package.json ./frontend/
COPY backend/package.json ./backend/
COPY backend/prisma/ ./backend/prisma/
COPY backend/prisma.config.ts ./backend/
RUN pnpm install --frozen-lockfile --filter backend...

COPY contracts/ ./contracts/
COPY backend/ ./backend/
RUN pnpm --filter backend... run build

WORKDIR /app/backend
EXPOSE 8000

CMD ["node", "-r", "tsconfig-paths/register", "dist/main"]
