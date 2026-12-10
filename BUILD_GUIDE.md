# fullstack-harness-starter — Guia de Construção

> **Documento histórico.** Este é o roteiro usado para construir o template e
> não é atualizado. Os trechos de workflow e as escolhas descritas aqui podem
> estar defasados: a fonte de verdade são os arquivos do repositório, o
> `AGENTS.md`, o `USAGE_GUIDE.md` e os ADRs em `docs/adr/`.

Guia de referência pra montar o boilerplate do zero a partir do OpenCode. Serve como checklist de execução, não como teoria — cada seção assume que você vai copiar/colar e adaptar.

---

## 1. Princípio norteador

O boilerplate não existe pra acelerar a primeira execução — existe pra eliminar as ~20-30 minutos de decisões repetidas toda vez que você inicia um projeto novo pra testar harness/modelo. Cada peça abaixo só entra se resolver isso. Se em algum momento você notar que uma peça está sendo overhead em vez de atalho, é sinal de tirar do template, não de manter "porque é boa prática".

---

## 2. Estrutura de pastas completa

```
fullstack-harness-starter/
├── frontend/                    # Next.js
│   ├── src/
│   ├── package.json
│   └── [1 teste de smoke]
├── backend/                     # NestJS
│   ├── src/
│   ├── package.json
│   └── [1 teste de smoke]
├── contracts/
│   └── schema.ts (ou openapi.yaml)
├── design-system/
│   ├── tokens.ts
│   ├── components/
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   └── Card.tsx
│   └── DESIGN.md
├── .github/
│   ├── workflows/
│   │   ├── opencode-spec.yml
│   │   ├── opencode-implement.yml
│   │   ├── opencode-review.yml
│   │   └── ci.yml
│   ├── ISSUE_TEMPLATE/
│   │   └── feature.md
│   └── pull_request_template.md
├── .opencode/
│   └── skills/                   # skills do Matt Pocock instaladas aqui
├── docker-compose.yml
├── .env.example
├── .editorconfig
├── .gitignore
├── CONTEXT.md
├── LICENSE
└── README.md
```

---

## 3. Scaffold mínimo — não pule isso

Já discutimos por quê: sem teste passando, ninguém (nem agente, nem você) tem sinal barato de "quebrou". O critério de pronto é objetivo: `docker compose up` sobe os dois lados, e `npm test` / `pytest` roda e passa em ambos, antes de qualquer commit de skill.

**Frontend** — página raiz renderiza, um teste de smoke:
```typescript
// frontend/src/app/page.test.tsx
import { render, screen } from '@testing-library/react';
import Page from './page';

test('renders without crashing', () => {
  render(<Page />);
  expect(screen.getByRole('main')).toBeInTheDocument();
});
```

**Backend** — health check, um teste de smoke:
```typescript
// backend/test/health.e2e-spec.ts
describe('HealthController (e2e)', () => {
  it('/health (GET) returns 200 and { status: "ok" }', async () => {
    const response = await request(app.getHttpServer())
      .get('/health')
      .expect(200);
    expect(response.body.status).toBe('ok');
  });
});
```

**`docker-compose.yml`** — um comando, ambiente inteiro de pé:
```yaml
services:
  frontend:
    build: ./frontend
    ports: ["3000:3000"]
    env_file: .env
  backend:
    build: ./backend
    ports: ["8000:8000"]
    env_file: .env
    depends_on: [db]
  db:
    image: postgres:17-alpine
    environment:
      POSTGRES_PASSWORD: dev
    volumes: ["pgdata:/var/lib/postgresql/data"]
volumes:
  pgdata:
```

Isso é o equivalente ao `init.sh` do "agente inicializador" que vimos — a diferença é que aqui ele já vem pronto no template, não precisa ser gerado por sessão de agente.

---

## 4. `CONTEXT.md` — template com slots vazios

Não escreva o conteúdo agora — escreva a **estrutura**. Ela é preenchida pelo `/grill-me` na primeira sessão real de cada novo projeto clonado do template.

```markdown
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
- [preenchido durante o projeto]

## Fora de escopo (por agora)
- [preenchido durante o projeto]

## ADRs
Ver `docs/adr/` — uma decisão arquitetural por arquivo, numerado.
```

Adicione `docs/adr/0001-template.md` com um esqueleto de ADR (Contexto / Decisão / Consequências) pra a primeira decisão real do projeto já nascer no formato certo.

---

## 5. `contracts/` — mínimo que já paga

Escolha **um** formato e fixe no template — não deixe o agente decidir isso a cada projeto:

- **TypeScript nos dois lados (NestJS + Next.js)** → Zod, schema único importado dos dois lados.

Coloque um exemplo mínimo já funcionando no template (não vazio) — um recurso de exemplo (`HealthStatus` ou similar) que os testes de smoke já consomem. Isso serve de referência viva de "como se usa o contrato aqui", em vez de exigir que a primeira sessão de `/implement` descubra o padrão sozinha.

---

## 6. `design-system/` — mínimo que já paga

```typescript
// design-system/tokens.ts
export const tokens = {
  color: { bg: '#0F0F10', fg: '#EDEDED', accent: '#4F8CFF', muted: '#7A7A7E' },
  spacing: [4, 8, 12, 16, 24, 32, 48],
  radius: { sm: 4, md: 8, lg: 12 },
  font: { display: 'Inter', body: 'Inter' },
} as const;
```

`DESIGN.md` curto, em prosa — regras que a skill de frontend-design deveria **seguir**, não decidir:
```markdown
# DESIGN.md
- Botão primário: sólido, radius `md`. Secundário: outline. Nunca sombra.
- Espaçamento sempre a partir da escala em tokens.spacing — não usar valor solto.
- Todo componente novo em design-system/components/ antes de duplicar em frontend/.
```

3 componentes bastam pra início: `Button`, `Input`, `Card`. O resto nasce por projeto, mas segue o padrão que esses três estabelecem.

> **Pacotes locais com Next.js 16 / Turbopack**
> `contracts/` e `design-system/` são pacotes locais referenciados com `file:../<pasta>`.
> Para evitar erros de resolução de módulo no Turbopack, os Dockerfiles usam
> `npm install --install-links` (copia o pacote em vez de criar symlink).
> Localmente, se o build falhar com `Can't resolve 'design-system'`, apague
> `node_modules/design-system` e reinstale com `npm install --install-links`.
> O `contracts/` se auto-compila no install (`prepare` auto-suficiente) — o
> `dist/` nunca é versionado (ADR 0004).

---

## 7. Skills do Matt Pocock — instalação

```bash
npx skills@latest add mattpocock/skills
```

No template, **instale mas não rode o setup**. O estado correto do boilerplate é: skills presentes em `.opencode/skills/`, mas `CONTEXT.md` ainda com slots vazios e `/setup-matt-pocock-skills` não executado. Isso preserva a decisão que já validamos: todo projeto novo clonado do template começa pelo `/grill-me`, não pelo `/grill-with-docs` — a infraestrutura de ADR/CONTEXT.md só se justifica a partir da 2ª-3ª feature, quando o atrito de repetir contexto aparecer de verdade.

Documente essa ordem no próprio README do template (seção 10, item de checklist).

---

## 8. Workflows do GitHub Actions

Três jobs separados — não um workflow monolítico. Isso é o que garante contexto limpo entre etapas.

**`.github/workflows/opencode-spec.yml`** — dispara por label, roda grill + spec, comenta na issue e para:
```yaml
name: opencode-spec
on:
  issues:
    types: [labeled]
permissions:
  contents: write
  issues: write
jobs:
  spec:
    if: github.event.label.name == 'ready-for-agent'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: sst/opencode/github@v1.18.32
        with:
          model: ${{ vars.MODEL_SPEC }}
          prompt: |
            Rode /grill-me (ou /grill-with-docs se CONTEXT.md já estiver
            preenchido) e depois /to-spec sobre esta issue. Não implemente
            nada. Comente o spec final na issue e peça confirmação com
            "/aprovar" antes de prosseguir.
```

**`.github/workflows/opencode-implement.yml`** — dispara por comentário `/aprovar`, roda tickets + implement, abre PR:
```yaml
name: opencode-implement
on:
  issue_comment:
    types: [created]
permissions:
  contents: write
  pull-requests: write
jobs:
  implement:
    if: contains(github.event.comment.body, '/aprovar')
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: sst/opencode/github@v1.18.32
        with:
          model: ${{ vars.MODEL_IMPLEMENT }}
          prompt: |
            Rode /to-tickets sobre o spec aprovado nesta issue, depois
            /implement em cada ticket com TDD. Crie branch nova, commits
            incrementais, abra PR ao final.
```

**`.github/workflows/opencode-review.yml`** — dispara por PR, contexto sempre limpo, modelo sempre diferente do implement:
```yaml
name: opencode-review
on:
  pull_request:
    types: [opened, synchronize]
permissions:
  contents: read
  pull-requests: write
jobs:
  review:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: sst/opencode/github@v1.18.32
        with:
          model: ${{ vars.MODEL_REVIEW }}
          prompt: |
            Rode /code-review nesta PR. Comente inline os problemas
            encontrados, checando especialmente uso de contracts/ e
            design-system/ conforme CONTEXT.md. Se estiver tudo certo,
            aprove com "lgtm". Se reprovar, essa é a única rodada de
            fix automática — não repita o ciclo indefinidamente.
```

**`.github/workflows/ci.yml`** — separado dos workflows de agente, roda em todo push, sem IA nenhuma envolvida:
```yaml
name: ci
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: docker compose build
      - run: docker compose run frontend-dev npm test
      - run: docker compose run backend npm test
```

Repare que os workflows de agente nunca expõem a chave de modelo pra PR vinda de fork — isso é comportamento padrão seguro das Actions, não desative.

---

## 9. Roteamento de modelos — centralizado, não hardcoded

Em vez de fixar nome de modelo dentro de cada YAML (o que te obriga a editar 3 arquivos toda vez que o OpenCode Go reprecificar, como acabou de acontecer com Qwen3.7 Max), centralize em GitHub Actions Variables (`Settings → Secrets and variables → Actions → Variables`). O roteamento vive **só** nos workflows — não existe roteamento por skill em sessões locais do OpenCode (ADR 0003).

| Variável | Valor atual sugerido | Reavaliar quando |
|---|---|---|
| `MODEL_SPEC` | modelo mais forte disponível pro grill/spec | sempre que o Go reprecificar (acontece com frequência) |
| `MODEL_IMPLEMENT` | modelo com melhor equilíbrio coding/volume | se o workhorse atual subir muito de preço |
| `MODEL_REVIEW` | modelo diferente do implement, especialista em tool-use/diff | raramente muda |

Isso transforma "trocar de modelo porque o Go mudou os limites" em editar uma variável no GitHub em vez de mexer em código. Documente no README qual foi a lógica de escolha (a tabela de roteamento que já construímos na conversa), não só o valor — a lógica sobrevive à próxima reprecificação, o valor não.

---

## 10. Checklist não-negociável

O que não pode faltar pro repo ser considerado "pronto pra usar como base":

- [ ] `docker compose up` sobe frontend + backend + db com um comando
- [ ] `npm test` passa em frontend e backend antes de qualquer skill rodar
- [ ] `CONTEXT.md` existe com estrutura de slots vazios, não em branco
- [ ] `contracts/` tem pelo menos um schema de exemplo já consumido pelos testes de smoke
- [ ] `design-system/` tem tokens + 3 componentes mínimos
- [ ] Skills do Pocock instaladas, `/setup-matt-pocock-skills` **não** executado
- [ ] 3 workflows de agente + 1 de CI puro, testados numa issue de exemplo
- [ ] `.env.example` com todas as variáveis que os workflows/compose esperam
- [ ] Permissões dos workflows no mínimo necessário (`contents`, `pull-requests`, `issues` — nada de `admin`)
- [ ] README com quickstart de 5 passos (clone → env → compose up → grill-me → primeira issue)

---

## 11. Diferenciais — o que eleva de "funcional" pra "referência reutilizável"

Nada aqui é obrigatório pra funcionar. É o que separa um boilerplate que você usa uma vez de um que você mantém por anos.

**Issue template que já prepara o `/grill-me`.** Em vez de campo livre, `.github/ISSUE_TEMPLATE/feature.md` com seções guiadas ("O que o usuário precisa fazer", "O que não deve mudar") — o agente entrevista melhor quando a issue já chega com estrutura mínima, em vez de texto corrido.

**PR template com checklist ligado ao `contracts/` e `design-system/`.** Três linhas: "mudança de contrato documentada em contracts/?", "novo componente visual usa tokens.ts?", "ADR atualizado se decisão arquitetural mudou?". Isso dá ao `/code-review` critério objetivo em vez de julgamento solto.

**Script de bootstrap além do compose.** Um `scripts/new-project.sh` que clona o template, renomeia, gera `.env` a partir do `.env.example`, e já roda `docker compose up -d` — reduz o "clonar template" pra um comando único em vez de 5 passos manuais.

**Registro leve de custo/sucesso por etapa.** Não precisa de dashboard — um `docs/harness-log.md` onde você anota, por PR, qual modelo rodou em cada etapa e se precisou de retrabalho. É o dado que te permite ajustar o roteamento da seção 9 com evidência em vez de achismo, conforme mais projetos passam pelo template.

**Dependabot ligado desde o início.** `.github/dependabot.yml` mínimo pro backend e frontend — como o repo vai gerar dependências via agente com frequência, ter atualização de segurança automática desde o primeiro commit evita acumular dívida silenciosa.

**Editorconfig + prettier/black fixados.** Como você vai trocar de modelo entre sessões (Kimi, DeepSeek, Qwen, etc.), cada um tem "sotaque" ligeiramente diferente de formatação. `.editorconfig` + formatter automático no CI elimina diffs de formatação misturados com diffs de lógica — deixa o `/code-review` revisar substância, não estilo.

**Um segundo template, não um "universal".** Já vimos essa lógica: se você usar Nuxt+NestJS num projeto e Next+Django em outro, resista à tentação de fazer um template com flags. Quando o segundo padrão de stack aparecer de verdade, crie `fullstack-harness-starter-nuxt-nest` como repo irmão, reaproveitando `contracts/`, `design-system/` e os workflows quase inalterados.

---

## 12. O que fica fora do template, de propósito

- **Merge automático** — nunca. Humano aprova sempre.
- **Ações destrutivas** (migração de banco, delete) — pedem aprovação explícita mesmo dentro do fluxo automatizado.
- **Loop de review-fix sem teto** — uma rodada de fix por reprovação, documentado explicitamente no prompt do workflow (seção 8), não deixado implícito.
- **Decisão de stack embutida em flag** — cada template é uma stack, não um menu.

---

## 13. Validação end-to-end — primeiro teste real

Antes de considerar o template pronto, rode o ciclo completo uma vez com uma feature trivial (ex: endpoint `/health` que retorna versão):

1. Clone o template, `docker compose up`, confirme testes passando.
2. Abra issue "adicionar campo de versão no /health", aplique label `ready-for-agent`.
3. Confirme que o job de spec comenta na issue e para, esperando `/aprovar`.
4. Comente `/aprovar`, confirme que a PR abre sozinha.
5. Confirme que o job de review roda em sessão separada e comenta/aprova.
6. Rode CI, confirme testes passando na PR.
7. Merge manual.

Se todos os 7 passos rodarem sem você editar YAML no meio do caminho, o template está pronto pra virar base de projeto de verdade — qualquer atrito que aparecer aqui é mais barato de corrigir agora, no template, do que depois, já replicado em três projetos diferentes.
