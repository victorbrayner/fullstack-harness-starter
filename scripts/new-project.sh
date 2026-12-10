#!/usr/bin/env bash
set -euo pipefail

TEMPLATE_REPO="${TEMPLATE_REPO:-}"
PROJECT_NAME="${1:-}"

if [ -z "$TEMPLATE_REPO" ]; then
  echo "Erro: defina TEMPLATE_REPO com a URL do repositório template."
  echo "Exemplo: TEMPLATE_REPO=https://github.com/seu-usuario/fullstack-harness-starter.git $0 meu-projeto"
  exit 1
fi

if [ -z "$PROJECT_NAME" ]; then
  echo "Uso: $0 <nome-do-projeto>"
  exit 1
fi

if [ -d "$PROJECT_NAME" ]; then
  echo "Erro: o diretório '$PROJECT_NAME' já existe."
  exit 1
fi

echo "→ Clonando template para $PROJECT_NAME..."
git clone "$TEMPLATE_REPO" "$PROJECT_NAME"
cd "$PROJECT_NAME"

echo "→ Removendo histórico do template..."
rm -rf .git
git init -q

echo "→ Gerando .env a partir de .env.example..."
cp .env.example .env

echo "→ Subindo ambiente com Docker Compose..."
docker compose up -d --wait

echo "→ Rodando smoke tests..."
docker compose run --rm frontend-dev pnpm test
docker compose run --rm backend-dev pnpm test
docker compose run --rm backend-dev pnpm run test:e2e

echo "→ Criando commit inicial..."
git add -A
git commit -q -m "chore: bootstrap from fullstack-harness-starter"

echo ""
echo "Projeto '$PROJECT_NAME' criado, ambiente de pé e smoke tests verdes."
echo "Próximos passos:"
echo "  cd $PROJECT_NAME"
echo "  pnpm install   # dependências locais e hook de pre-commit"
echo "  # crie o repo remoto e configure as Variables MODEL_* (README)"
echo "  # rode /setup-matt-pocock-skills e depois /grill-me no OpenCode"
echo "  # valide o circuito: issue → ready-for-agent → /aprovar (USAGE_GUIDE §7)"
