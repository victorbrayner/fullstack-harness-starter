FROM node:20-alpine AS builder

WORKDIR /app

COPY contracts/ ./contracts/
RUN cd contracts && npm install --install-links && npm run build

COPY design-system/ ./design-system/
COPY frontend/package*.json ./frontend/
RUN cd frontend && npm install --install-links

COPY frontend/ ./frontend/
RUN cd frontend && npm run build

FROM node:20-alpine AS runner

RUN apk add --no-cache wget

WORKDIR /app

ENV NODE_ENV=production
ENV HOSTNAME=0.0.0.0
ENV PORT=3000

COPY --from=builder /app/frontend/.next/standalone ./
COPY --from=builder /app/frontend/.next/static ./.next/static

EXPOSE 3000

CMD ["node", "server.js"]
