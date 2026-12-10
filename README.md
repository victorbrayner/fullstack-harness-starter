# fullstack-harness-starter

Casca inicial Next.js + NestJS + PostgreSQL para projetos de pequena e média
escala desenvolvidos com agentes de IA no fluxo **issue-to-PR**.

## Stack

- Next.js 16 + React 19
- NestJS 11
- PostgreSQL 17
- Prisma 7 (client, migrations, driver adapter `pg`)

## Quickstart

1. Clone o repositório e copie `.env.example` para `.env`
2. Rode `docker compose up` — frontend (3000), backend (8000) e db (5432
   exposto ao host para migrations/tooling do Prisma) sobem com healthchecks
3. Instale o GitHub App do OpenCode no repositório, configure o Secret
   `OPENCODE_API_KEY` e as Variables `MODEL_*` (USAGE_GUIDE §3.4)
4. Rode `bash scripts/protect-main.sh` (CI obrigatório + aprovação na `main`,
   labels do fluxo) e ajuste o dono em `.github/CODEOWNERS`
5. Rode `/setup-matt-pocock-skills` no OpenCode (cria `docs/agents/`)
6. Rode `/grill-me` localmente para preencher o `CONTEXT.md`
7. Valide o circuito completo com a feature trivial (USAGE_GUIDE §7)

O guia completo de uso do workflow é o `USAGE_GUIDE.md`.

## Desenvolvimento local (fora do Docker)

O repositório é um monorepo com **pnpm workspaces + Turborepo** (ADR 0007).
Pré-requisitos: Node 20+ e pnpm (`npm install -g pnpm` ou `corepack enable`; a
versão fica fixada no `packageManager` do `package.json` da raiz).

```bash
pnpm install        # instala tudo e gera o client do Prisma
pnpm dev            # contracts (watch) + frontend :3000 + backend :8000
```

Comandos da raiz (rodam em todos os pacotes, na ordem certa, com cache):

| Comando | O que faz |
|---|---|
| `pnpm dev` | modo desenvolvimento com hot reload; mudanças no `contracts` recompilam sozinhas |
| `pnpm build` | build de produção de todos os pacotes |
| `pnpm typecheck` | `tsc --noEmit` em todos os pacotes |
| `pnpm lint` | ESLint nos apps |
| `pnpm test` | testes unitários e e2e de API |
| `pnpm format` / `pnpm format:check` | Prettier nos apps |
| `pnpm db:migrate` / `pnpm db:generate` / `pnpm db:studio` | Prisma (precisa do `db` de pé: `docker compose up -d db`) |

Para um pacote só: `pnpm --filter backend test`. Para adicionar dependência:
`pnpm --filter frontend add <pacote>`.

## Testes e checagens

O serviço `frontend` roda o server standalone em modo produção (imagem slim,
sem toolchain). Os comandos de desenvolvimento (jest, eslint, prettier) rodam
no serviço `frontend-dev`.

```bash
# Typecheck
docker compose run --rm frontend-dev pnpm run typecheck
docker compose run --rm backend pnpm run typecheck

# Unit / smoke
docker compose run --rm frontend-dev pnpm test
docker compose run --rm backend pnpm test

# Lint (erros) — formatação é papel do Prettier
docker compose run --rm frontend-dev pnpm run lint
docker compose run --rm backend pnpm run lint

# Formatação
docker compose run --rm frontend-dev pnpm run format:check
docker compose run --rm backend pnpm run format:check

# E2E (valida frontend standalone + backend integrados)
docker compose --profile e2e run --rm e2e
```

O `ci.yml` roda a mesma suíte (build Docker + typecheck + testes + lint +
formatação + e2e) em push para `main` e em toda PR.

## Estrutura

- `frontend/` — Next.js (server standalone em produção; toolchain via `frontend-dev`)
- `backend/` — NestJS (Prisma em `backend/prisma/`; client gerado em `backend/src/generated/`)
- `contracts/` — schemas compartilhados (Zod), pacote do workspace compilado para `dist/` (build/watch via Turborepo)
- `design-system/` — tokens e componentes visuais, pacote local consumido via `transpilePackages`
- `e2e/` — imagem Docker do Playwright (os testes ficam em `frontend/e2e/`)
- `AGENTS.md` — regras para agentes e mapa de skills por fase
- `.github/workflows/` — workflows do OpenCode e CI
- `.opencode/skills/` — skills carregadas pelo OpenCode (processo e stack)
- `docs/adr/` — decisões arquiteturais
- `docs/harness-log.md` — registro de custo/sucesso por PR
- `scripts/` — utilitários (bootstrap de projeto novo, proteção da `main`)
- `USAGE_GUIDE.md` — guia completo de uso do workflow

## Workflow de agentes

O ciclo de uma feature: issue + label `ready-for-agent` → spec automático que
comenta na issue e **para** → `/aprovar` (humano) → implementação com TDD que
abre PR → review automático de modelo diferente + CI → **merge manual**. Só
mantenedores (owner, member ou collaborator) conseguem disparar o `/aprovar`, e
falhas de agente são avisadas na própria issue com o label `agent-failed`. O
passo a passo detalhado, o setup de projeto novo e o troubleshooting estão no
`USAGE_GUIDE.md`.

As regras que o review cobra estão no `AGENTS.md`: mudança de shape começa em
`contracts/`; nada visual fora de `design-system/`; decisão arquitetural vira
ADR em `docs/adr/`; `CONTEXT.md` atualizado quando o domínio muda.

## Skills instaladas

As skills vivem em `.opencode/skills/` e são carregadas pelo OpenCode. O pacote
completo (40 skills, fontes em `skills-lock.json`) é mantido no formato
original, sem edições locais (ADR 0006). Quais skills cada fase usa está no
mapa do `AGENTS.md` e nos prompts dos workflows.

### Fluxo issue-to-PR (Matt Pocock)

- `to-spec` — transformar a issue em spec (fase de spec)
- `to-tickets` — quebrar o spec em fatias verticais
- `implement` — executar tickets com disciplina
- `tdd` — red-green-refactor
- `diagnosing-bugs` — reproduzir e isolar bugs antes de corrigir
- `code-review` — review de qualidade (fase de review)
- `grill-me` / `grill-with-docs` — entrevista de domínio, **só em sessões locais**

### Stack técnica

- `vercel-react-best-practices` — performance React/Next.js (oficial Vercel)
- `vercel-composition-patterns` — padrões de componentes escaláveis (oficial Vercel)
- `nestjs-best-practices` — arquitetura, DI, segurança e performance NestJS
- `prisma-database-setup` — configuração Prisma com PostgreSQL (oficial Prisma)
- `prisma-client-api` — queries, CRUD e transações com Prisma Client (oficial Prisma)

Para instalar/atualizar, use `npx skills@latest add <source>`. Como o OpenCode lê
skills de `.opencode/skills/`, skills instaladas em `.agents/skills/` pelo CLI
universal devem ser movidas manualmente para `.opencode/skills/`.

## Roteamento de modelos

As variáveis abaixo devem ser configuradas em **GitHub Actions Variables**
(`Settings → Secrets and variables → Actions → Variables`).

A lógica de escolha importa mais do que o valor exato — o valor muda sempre
que o OpenCode Go reprecificar.

| Variável | Função | Lógica de escolha | Reavaliar quando |
|---|---|---|---|
| `MODEL_SPEC` | `/to-spec` | Modelo mais forte disponível para especificação | Sempre que o Go reprecificar |
| `MODEL_IMPLEMENT` | `/to-tickets`, `/implement`, `/tdd` | Modelo com melhor equilíbrio entre coding e volume de saída | Se o workhorse atual subir muito de preço |
| `MODEL_REVIEW` | `/code-review` | Modelo diferente do implement, especialista em tool-use/diff | Raramente muda |

O roteamento acontece **nos workflows** de `.github/workflows/`, que recebem as
variáveis via `${{ vars.MODEL_* }}` — trocar de modelo é alterar um valor no
GitHub, sem mexer em YAML. Não existe roteamento de modelo por skill em sessões
locais do OpenCode: na interação local, o modelo é o que você escolher na TUI
(ver ADR 0003).

## Persistência (Prisma)

Stack fixa: Prisma 7 + PostgreSQL (ADR 0005). O schema nasce sem models e sem
código runtime — `PrismaModule`/`PrismaService` nascem com o primeiro recurso
que precisar de banco. Para criar o primeiro model:

1. Edite `backend/prisma/schema.prisma` com o model desejado.
2. Com o banco de pé (`docker compose up -d db`), rode a migration **do host**:
   `pnpm db:migrate` na raiz. Os arquivos de migration precisam
   persistir no checkout — nunca rode `prisma migrate` via `docker compose run`
   (o container é efêmero e a migration se perde).
3. Depois de cada mudança de schema, regenere o client:
   `pnpm db:generate` na raiz (o `pnpm install` também dispara sozinho).
4. Crie o `PrismaService` com `PrismaClient` + adapter `PrismaPg`, seguindo as
   skills `prisma-database-setup` e `prisma-client-api` (import do client:
   `./generated/client` ou `../generated/client`, conforme a pasta do módulo).

## Checklist de uso

- [ ] `docker compose up` sobe frontend (standalone) + backend + db com healthchecks
- [ ] `pnpm install` e `pnpm typecheck && pnpm lint && pnpm test` passam na raiz
- [ ] Teste E2E passa (`docker compose --profile e2e run --rm e2e`)
- [ ] `CONTEXT.md` foi preenchido via `/grill-me`
- [ ] `/setup-matt-pocock-skills` foi executado
- [ ] Skills técnicas de Next.js, NestJS e Prisma estão em `.opencode/skills/`
- [ ] GitHub App do OpenCode instalado, Secret `OPENCODE_API_KEY` e Variables `MODEL_*` configurados
- [ ] `scripts/protect-main.sh` executado e `.github/CODEOWNERS` com o dono correto
- [ ] Circuito GitHub validado com a feature trivial (USAGE_GUIDE §7)
