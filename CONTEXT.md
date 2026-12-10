# CONTEXT.md

## O que é
[preenchido na primeira sessão de /grill-me]

## Stack
Frontend: [Next.js] · Backend: [NestJS] · DB: PostgreSQL

## Modelo de domínio
[preenchido conforme features chegam]

## Contrato de API
Fonte de verdade em `contracts/`. Qualquer mudança de shape passa por lá primeiro.

## Sistema visual
Componentes e tokens em `design-system/`. Não crie cor/espaçamento novo
sem justificar em ADR.

## Decisões já tomadas
- Fluxo issue-to-PR orquestrado pelas skills do Matt Pocock (`to-spec`, `to-tickets`, `implement`, `tdd`, `code-review`); entrevista de domínio (`grill-me`, `grill-with-docs`) só em sessões locais. Regras e mapa de skills por fase no `AGENTS.md`.
- Pacote completo de skills mantido no formato original, sem edições locais (ADR 0006).
- Skills técnicas instaladas para as stacks principais:
  - Next.js / React: `vercel-react-best-practices`, `vercel-composition-patterns`
  - NestJS: `nestjs-best-practices`
  - Prisma: `prisma-database-setup`, `prisma-client-api`
- Skills ficam em `.opencode/skills/` para serem carregadas pelo OpenCode.
- Roteamento de modelos vive nos workflows do GitHub (GitHub Actions Variables);
  sem roteamento local por skill (ADR 0003).
- Monorepo com pnpm workspaces + Turborepo; `contracts/` compilado para `dist/`
  (nunca versionado) pelo pipeline do Turborepo (ADR 0007, substitui o 0004).
- Lint: ESLint (erros) + Prettier (estilo), com `eslint-config-prettier`
  eliminando conflitos entre os dois, nos dois apps.
- TypeScript strict ativo em `frontend/` e `backend/`.
- Persistência: Prisma + PostgreSQL como stack fixa; o wiring runtime
  (PrismaModule/PrismaService) nasce no primeiro recurso que precisar de
  banco (ADR 0005).

## Fora de escopo (por agora)
- [preenchido durante o projeto]

## ADRs
Ver `docs/adr/` — uma decisão arquitetural por arquivo, numerado.
