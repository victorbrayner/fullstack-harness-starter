FROM node:20-alpine

RUN apk add --no-cache wget

WORKDIR /app

COPY contracts/ ./contracts/
RUN cd contracts && npm install --install-links && npm run build

COPY backend/package*.json ./backend/
COPY backend/prisma/ ./backend/prisma/
COPY backend/prisma.config.ts ./backend/
RUN cd backend && npm install --install-links

COPY backend/ ./backend/
RUN cd backend && npm run build

WORKDIR /app/backend
EXPOSE 8000

CMD ["npm", "run", "start:prod"]
