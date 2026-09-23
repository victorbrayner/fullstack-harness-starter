# Revisão do Boilerplate — fullstack-harness-starter

Este documento registra a análise do boilerplate enquanto **casca pronta para
projetos pessoais de complexidade média**, com decisões arquiteturais voltadas
para orquestração de agentes de IA. Os itens abaixo foram levantados para guiar
melhorias futuras, não para desqualificar o template.

---

## ✅ Pontos fortes

| Área | Avaliação |
|---|---|
| **Separação de contratos e design-system** | `contracts/` e `design-system/` como pacotes locais forçam o agente a respeitar fronteiras. O exemplo `HealthStatusSchema` já é consumido pelos dois lados, funcionando como referência viva. |
| **Docker compose com healthchecks** | Dependências condicionais (`depends_on` + `condition: service_healthy`) garantem ordem de subida correta. Essencial para CI e para `docker compose up` funcionar de primeira. |
| **Workflows de agente separados** | `spec` → `implement` → `review` em jobs distintos evita contaminação de contexto. O CI puro separado da IA também é acerto. |
| **Roteamento de modelos centralizado** | Usar GitHub Actions Variables (`MODEL_SPEC`, `MODEL_IMPLEMENT`, `MODEL_REVIEW`) em vez de hardcoded no YAML economiza tempo toda vez que os preços/modelos mudam. |
| **Documentação de contexto** | `CONTEXT.md`, template de ADR e `harness-log.md` criam a infraestrutura mínima para que agentes de múltiplas sessões não percam o fio. |
| **Skills do Matt Pocock instaladas** | O conjunto cobre especificação, implementação, review, debug, handoff — encaixa bem no propósito. |
| **Skills técnicas de stack** | Foram adicionadas skills oficiais/populares para Next.js (`vercel-react-best-practices`, `vercel-composition-patterns`), NestJS (`nestjs-best-practices`) e Prisma (`prisma-database-setup`, `prisma-client-api`). |

---

## ⚠️ Riscos e achados específicos

### 1. Inconsistência de tipos no frontend
- `react` e `react-dom` são `^19.2.8`, mas `@types/react` e `@types/react-dom` são `^18.3.x`. Isso pode gerar erros de tipagem ou comportamentos inesperados.

### 2. `backend npm test` não roda testes unitários
- O script `"test"` aponta para `jest --config ./test/jest-e2e.json`, ou seja, só roda E2E. O arquivo `health.controller.spec.ts` existe, mas não é executado por nenhum script padrão. O CI também só roda esse "test" que na verdade é E2E.

### 3. `frontend/Dockerfile` contradiz `output: 'standalone'`
- O `next.config.js` define `output: 'standalone'`, mas o `CMD` é `npm start` (`next start`). Para aproveitar o standalone, o comando deveria apontar para `.next/standalone/server.js`. Do jeito atual funciona, mas não usa a otimização.

### 4. `contracts/dist` está no `.gitignore`, mas o `package.json` aponta para `dist/index.js`
- Em um clone limpo, `frontend` e `backend` não encontram o entrypoint do pacote `contracts` até que alguém rode `npm run build` dentro de `contracts/`. Os Dockerfiles fazem isso, mas desenvolvimento local pode quebrar silenciosamente.

### 5. `.opencode/agents.json` usa sintaxe `${MODEL_SPEC}`
- Não está claro se o OpenCode expande variáveis de ambiente dentro desse arquivo. Se não expandir, o roteamento por skill vai falhar. O README afirma que é a fonte do roteamento, então esse é um ponto de risco.

### 6. `.opencode/.gitignore` ignora `package.json` e `package-lock.json`, mas eles estão versionados
- Isso é contraditório. Se alguém apagar e recriar esses arquivos, eles serão ignorados pelo git.

### 7. Backend sem strict mode
- `strictNullChecks`, `noImplicitAny`, `strictBindCallApply` estão desligados. Para um boilerplate que vai ser estendido por agentes, isso aumenta a chance de erros de tipo passarem despercebidos.

### 8. `backend` tem script `lint`, mas não tem `eslint` instalado
- `npm run lint` vai falhar.

### 9. `scripts/new-project.sh` ainda tem placeholder do repositório
- `TEMPLATE_REPO="https://github.com/seu-usuario/fullstack-harness-starter.git"` precisa ser substituído ou documentado.

### 10. Action `sst/opencode/github@latest`
- Usar `latest` pode quebrar o workflow se a action mudar. Recomendo fixar uma versão.

### 11. Nenhum ORM/DB access layer apesar do PostgreSQL no compose
- Isso pode ser proposital, mas significa que toda vez que um projeto começar, o agente terá que tomar a decisão de qual ORM usar. Como skills de Prisma foram instaladas, vale considerar adicionar Prisma como default no boilerplate.

### 12. `frontend/package.json` não tem eslint configurado
- Apenas Prettier. Falta padronização de lint no frontend.

### 13. `ci.yml` dispara em `push` e `pull_request`
- Quando abre PR de branch, dispara duas vezes. Pode ser otimizado com filtros de branch.

### 14. `opencode-implement.yml` dispara em qualquer comentário contendo `/aprovar`
- Não verifica se o comentário está na issue correta ou se há spec. Pode ser acionado acidentalmente.

### 15. `opencode-review.yml` não dispara em `reopened`
- E a restrição de "uma rodada de fix" está só no prompt, não em mecanismo.

---

## 🔧 Sugestões de melhoria

### Prioridade alta

1. **Alinhar tipos do React** — subir `@types/react` e `@types/react-dom` para versões compatíveis com React 19.
2. **Separar testes do backend** — criar `test:unit` e `test:e2e`, e ajustar o script `test` para rodar ambos ou ao menos rodar unitários. Atualizar `ci.yml` para cobrir unitários.
3. **Resolver o problema do `contracts/dist`** — adicionar um script `prepare` em `contracts` que faça build automaticamente após `npm install`, ou garantir que o pacote aponte para o source em desenvolvimento e para `dist` só no Docker.
4. **Verificar/confirmar funcionamento do `.opencode/agents.json`** — testar se `${MODEL_SPEC}` é expandido. Se não for, substituir por valores padrão ou documentar que o roteamento real está só nos workflows.
5. **Corrigir `.opencode/.gitignore`** — remover `package.json` e `package-lock.json` da lista de ignorados, já que estão versionados.

### Prioridade média

6. **Ativar strict mode no backend** — pelo menos `strictNullChecks` e `noImplicitAny`.
7. **Consertar Dockerfile frontend para standalone** — ou ajustar o `CMD` para `.next/standalone/server.js`, ou remover `output: 'standalone'`.
8. **Instalar e configurar ESLint no backend** — ou remover o script `lint` se não for usar.
9. **Pinar versão da action `sst/opencode/github`** — ex: `@v1`.
10. **Substituir placeholder do `new-project.sh`** ou deixar um comentário explícito no README.
11. **Adicionar Prisma como ORM default** — instalar `@prisma/client` e `prisma` no backend, criar schema inicial e primeira migration, já que as skills de Prisma estão instaladas.

### Refinamentos

12. **Considerar npm/pnpm workspaces** na raiz para unificar installs e evitar duplicação de dependências entre `frontend` e `backend`.
13. **Melhorar healthcheck do backend** — usar `@nestjs/terminus` para verificar conexão com o banco, não só retornar `{ status: 'ok' }`.
14. **Revisar gatilhos dos workflows** — adicionar `reopened` no review, verificar autor/issue no implement.
15. **Adicionar `.agents/` ao `.gitignore`** caso o skills CLI seja usado novamente, já que skills devem terminar em `.opencode/skills/` para o OpenCode.

---

## Resumo executivo

O boilerplate já é uma base sólida para projetos pessoais orquestrados por
agentes. Os pontos fortes estão na **arquitetura de separação** (contratos,
design-system), na **automação do ciclo de especificação/implementação/review**
e na **infraestrutura de contexto** (CONTEXT.md, ADRs, harness-log). Os
principais riscos são **inconsistências de tipos/testes**, **resolução do pacote
`contracts`** e a **validação do `agents.json`** — itens que, se não corrigidos,
vão gerar atrito exatamente no momento em que você quer que o agente rode sozinho.

---

## Apêndice — Resoluções (2026-09)

Registro do que foi feito com cada achado desta revisão quando o template foi
fechado para uso como base. Contexto completo em `USAGE_GUIDE.md` §6; decisões
nos ADRs 0003–0005.

| # | Achado | Resolução |
|---|---|---|
| 1 | Tipos React 18 vs 19 | ✅ `@types/react`/`@types/react-dom` ^19 |
| 2 | `npm test` backend só rodava e2e | ✅ `test` = unit + e2e; `test:unit`/`test:e2e` explícitos |
| 3 | Dockerfile contradizia `output: 'standalone'` | ✅ Multi-stage com runner slim rodando `node server.js` |
| 4 | `contracts/dist` gitignored mas era o entrypoint | ✅ `prepare` auto-suficiente, validado em install limpo (ADR 0004) |
| 5 | `agents.json` com `${MODEL_SPEC}` | ✅ Configuração morta **confirmada** (OpenCode não lê `agents.json`/`modelRouting`) — removido (ADR 0003) |
| 6 | `.opencode/.gitignore` contraditório | ✅ Vestígios do skills CLI removidos; ignore só `node_modules` |
| 7 | Backend sem strict mode | ✅ `strict: true` (frontend já tinha) |
| 8 | `lint` sem eslint instalado | ✅ ESLint flat config nos dois apps + lint no CI |
| 9 | `new-project.sh` com placeholder | ✅ `TEMPLATE_REPO` via env, erro claro, smoke tests no final |
| 10 | Action `sst/opencode/github@latest` | ✅ Pinned `@v1.18.32` (repo migrou `sst` → `anomalyco`) |
| 11 | Nenhum ORM apesar das skills Prisma | ✅ Prisma 7 mínimo sem runtime morto (ADR 0005) |
| 12 | Frontend sem eslint | ✅ Resolvido junto do item 8 |
| 13 | `ci.yml` disparo duplo em PR | ✅ `push: [main]` + `pull_request` + `concurrency` |
| 14 | Gatilhos dos workflows (implement/review) | ✅ Guarda no `/aprovar` (issue + label); `reopened` no review |
| 15 | `.agents/` no gitignore | ✅ Já coberto pela seção "Legacy agent folder" |

Adicionado durante a correção: serviço `frontend-dev` no compose (a toolchain
não vive no runner slim do standalone) e porta 5432 exposta no `db` (sem ela o
`prisma migrate` do host não alcança o Postgres).

Fora do escopo desta leva, mantidos como sugestão futura: npm workspaces e
`@nestjs/terminus` no healthcheck do backend.
