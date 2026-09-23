FROM mcr.microsoft.com/playwright:v1.62.1-jammy

WORKDIR /app

COPY contracts/ ./contracts/
RUN cd contracts && npm install --install-links && npm run build

COPY design-system/ ./design-system/
COPY frontend/package*.json ./frontend/
RUN cd frontend && npm install --install-links

COPY frontend/ ./frontend/

WORKDIR /app/frontend
CMD ["npx", "playwright", "test"]
