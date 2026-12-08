# AGENTS.md — Poupança de Sophia & Ícaro

Este arquivo serve como referência técnica e de domínio para qualquer agente de IA trabalhando no projeto **Poupança de Sophia & Ícaro**.

## Manutenção Contínua deste Contexto (`AGENTS.md`)

- **Regra obrigatória para agentes:** Sempre que uma alteração relevante for realizada no projeto (novas dependências, scripts, arquivos de configuração, mudanças de arquitetura/rotas, regras de negócio, correções com lições aprendidas ou novas medições de performance), **atualize este `AGENTS.md` automaticamente** antes de finalizar a tarefa, sem esperar solicitação explícita do usuário.
- Registre apenas fatos verificados no código/execução atual, mantendo o documento conciso e atualizado.

## Visão Geral

Aplicação web em **Next.js (App Router)** com visual retrô de caderneta bancária. Atualmente, a rota principal (`/`) exibe a página **"TabNews — Em Construção"** com contagem dinâmica de conteúdos publicados via API pública do TabNews e celebração com confetes, enquanto a calculadora de rendimentos (**Poupança de Sophia & Ícaro**, com juros compostos e tabela regressiva de Imposto de Renda de `1` a `600` meses) foi movida para `/investecal`.

## Arquitetura e Estrutura

- `package.json`: scripts npm, dependências principais (`next`, `react`, `react-dom`, `chart.js`, `react-confetti`), devDependencies de qualidade e testes (`eslint`, `eslint-config-next`, `prettier`, `eslint-config-prettier`, `husky`, `lint-staged`, `vitest`) e configuração do `lint-staged`. Consulte este arquivo para versões exatas.
- `.husky/pre-commit`: hook de pre-commit do Husky v9 que entra em `poupanca-sophia-icaro/` e executa `npx lint-staged` (`eslint` e `prettier --check` nos arquivos em stage).
- `../.github/workflows/lint.yml`: workflow de CI (`ESLint` e `Prettier`) executado em `pull_request`.
- `../.github/workflows/test.yml`: workflow de CI (`Build & Vitest`) executado em `pull_request` que roda `npm ci` e `npm test` em `poupanca-sophia-icaro/`.
- `eslint.config.mjs`: configuração _flat_ do ESLint para Next.js 16 (`eslint-config-next/core-web-vitals` + `eslint-config-prettier/flat` para evitar conflitos com o Prettier, além de `globalIgnores` para `.next/**`, `out/**`, `build/**` e `next-env.d.ts`).
- `.prettierrc` e `.prettierignore`: configuração de formatação Prettier (`semi: true`, `singleQuote: true`, `tabWidth: 2`, `trailingComma: "es5"`) e exclusões (`.next/`, `out/`, `build/`, `node_modules/`, `package-lock.json`).
- `vitest.config.mjs`: configuração do Vitest com ambiente `node` e timeouts de `30000` ms para subida/desligamento do servidor nos testes de integração.
- `tests/routes.test.js`: suíte de testes de integração com Vitest que inicia `next start` em porta efêmera livre (`127.0.0.1`), verifica `GET /` (status `200` e conteúdo `"EM CONSTRUÇÃO"`), verifica rota inexistente (status `404`) e encerra o servidor em `afterAll`.
- `app/layout.js`: Server Component raiz com `metadata` e carregamento de fontes via `next/font/google`.
- `app/globals.css`: estilos globais da interface retrô, página em construção, estado de carregamento sem CLS (`.construction-stats-loading`, `min-height` em `.construction-stats-value`) e responsividade.
- `app/page.js`: Server Component dinâmico (`force-dynamic`) da página inicial (`/`) **"TabNews — Em Construção"**. Faz streaming do contador de conteúdos via `<Suspense>` (`TabNewsStats` + `TabNewsStatsFallback`), consulta o cabeçalho `x-pagination-total-rows` da API do TabNews (`https://www.tabnews.com.br/api/v1/contents?page=1&per_page=1`) com `AbortSignal.timeout(5000)` e descarte do corpo da resposta (`response.body?.cancel()`), além de renderizar `ConfettiBurst` e links para o TabNews e `/investecal`.
- `app/ConfettiBurst.js`: Client Component (`'use client'`) que carrega `react-confetti` sob demanda via `next/dynamic(..., { ssr: false })`, respeita `prefers-reduced-motion: reduce`, usa listener `resize` passivo com `requestAnimationFrame` e desmonta o canvas após `onConfettiComplete`.
- `app/investecal/page.js`: Client Component (`'use client'`) com a calculadora original ("Poupança de Sophia & Ícaro"), contendo formulários, validações, cálculos financeiros, tabela de extrato mensal e gráfico `Chart.js`.

## Regras de Negócio

- **Taxa mensal bruta:** `1,16%` ao mês, aplicada de forma composta (`valorBruto = deposito * (1 + 0.0116) ^ meses`).
- **Imposto de Renda (tabela regressiva sobre o ganho bruto):**
  - `1` a `6` meses: `22,5%`
  - `7` a `12` meses: `20,0%`
  - `13` a `24` meses: `17,5%`
  - `25` meses ou mais: `15,0%`
- **Validações de entrada:** depósito numérico entre `0,01` e `10.000.000,00`; período inteiro entre `1` e `600` meses.

## Comandos

Execute a partir do diretório `poupanca-sophia-icaro/`:

- Instalar dependências: `npm install` (requer `BypassSandbox: true` neste ambiente por acesso à rede)
- Ambiente de desenvolvimento: `npm run dev`
- Build de produção: `npm run build` (requer acesso à rede para baixar fontes via `next/font/google`)
- Iniciar servidor de produção: `npm run start`
- Lint (ESLint CLI — `next lint` foi removido no Next.js 16): `npm run lint`
- Formatar arquivos (Prettier): `npm run format`
- Verificar formatação (Prettier): `npm run format:check`
- Build e testes de integração (Vitest): `npm test` (executa `npm run build && vitest run`; requer `BypassSandbox: true` por causa do `next build` com Google Fonts)
- Configurar hooks do Husky (também executado automaticamente no `npm install`): `npm run prepare`

## Skills e Referências de Performance

- **`vercel-react-best-practices`** (`.agents/skills/vercel-react-best-practices/SKILL.md`, registrada em `skills-lock.json` a partir de `vercel-labs/agent-skills`): guia de otimização React/Next.js usado como referência para revisar e refatorar a página inicial (`/`) com foco em:
  - **Streaming SSR (`async-suspense-boundaries`)**: isolamento do `fetch` da API do TabNews em `TabNewsStats` com `<Suspense>` para liberar o shell HTML imediatamente, além de `AbortSignal.timeout(5000)` e `response.body?.cancel()`.
  - **Code splitting (`bundle-dynamic-imports`)**: carregamento assíncrono de `react-confetti` via `next/dynamic(..., { ssr: false })` em `app/ConfettiBurst.js`.
  - **Otimização de eventos e renderização (`client-passive-event-listeners`, `rendering-hoist-jsx`)**: listener `resize` passivo com `requestAnimationFrame`, respeito a `prefers-reduced-motion: reduce`, limpeza via `onConfettiComplete`, hoisting de `ORNAMENT`/`NUMBER_FORMATTER`/`CONFETTI_STYLE` e prevenção de CLS no placeholder do contador.

## Notas Operacionais do Ambiente (Lições Aprendidas)

- **Medição de performance e navegador:**
  - Evitar o servidor MCP `chrome-devtools` (`navigate_page`) neste ambiente: ele apresentou travamentos indefinidos ignorando até o parâmetro `timeout`.
  - Alternativa validada: usar `/usr/bin/google-chrome` em modo headless (`--headless=new --no-sandbox --disable-gpu --disable-dev-shm-usage --remote-debugging-port=0`) fora do sandbox (`BypassSandbox: true`), conectando via Chrome DevTools Protocol (`WebSocket` nativo do Node.js).
- **Isolamento de rede e porta `3000`:**
  - Rodar `npm run start` dentro do sandbox padrão isola o `localhost:3000` de outros processos e bloqueia a API externa do TabNews (exibindo `"Indisponível no momento"`). Para simular a visita real com acesso à rede, iniciar o servidor com `BypassSandbox: true` e checar antes se a porta `3000` já está em uso (`EADDRINUSE`).
- **Git:** comandos de escrita no repositório (`git add`, `git commit`, `git push`) requerem `BypassSandbox: true` neste ambiente.
- **ESLint + Prettier (Next.js 16):** no Next.js 16 o comando `next lint` foi removido em favor da CLI direta (`eslint .`) com _flat config_ (`eslint.config.mjs`). Em `app/ConfettiBurst.js`, a regra `react-hooks/set-state-in-effect` exige evitar `setState` síncrono dentro de `useEffect` (o retorno antecipado para `prefers-reduced-motion: reduce` mantém `viewport` zerado sem chamar `setIsDone(true)`).
- **Husky + lint-staged em subdiretório:** como `.git` fica na raiz (`TabNews-IA-Clone/`) e `package.json` em `poupanca-sophia-icaro/`, o script `prepare` executa `cd .. && husky poupanca-sophia-icaro/.husky` (padrão oficial do Husky v9 para projetos fora da raiz Git) e `.husky/pre-commit` faz `cd poupanca-sophia-icaro && npx lint-staged`.

## Baseline de Performance da Home (`/`)

- **1ª visita (produção local, cache limpo, `1440×900`, sem throttling):**
  - Com API do TabNews ao vivo: TTFB `~455 ms`, FCP/LCP `~1.596 ms`, Load `~1.634 ms`, CLS `0`, TBT `~253 ms`.
  - Com fallback imediato (sem rede): TTFB `~72 ms`, FCP/LCP `~892 ms`, Load `~923 ms`, CLS `0`, TBT `~226 ms`.
- **Gargalos identificados:**
  - `app/page.js` usa `force-dynamic` + `cache: 'no-store'` no `fetch` da API do TabNews (agora isolado via `<Suspense>` e com `AbortSignal.timeout(5000)`, mas ainda dependente de rede em cada visita).
  - Volume de JS na home (`~730 KB` decodificados / `~222 KB` transferidos antes do code splitting de `react-confetti`), gerando Long Tasks (`TBT > 200 ms`).
  - `app/layout.js` carrega 3 famílias de fontes Google (`~157 KB` em `.woff2`).
