# AGENTS.md — Poupança de Sophia & Ícaro

Este arquivo serve como referência técnica e de domínio para qualquer agente de IA trabalhando no projeto **Poupança de Sophia & Ícaro**.

## Visão Geral

Aplicação web em **Next.js (App Router)** com visual retrô de caderneta bancária. Atualmente, a rota principal (`/`) exibe a página **"TabNews — Em Construção"** com contagem dinâmica de conteúdos publicados via API pública do TabNews e celebração com confetes, enquanto a calculadora de rendimentos (**Poupança de Sophia & Ícaro**, com juros compostos e tabela regressiva de Imposto de Renda de `1` a `600` meses) foi movida para `/investecal`.

## Arquitetura e Estrutura

- `package.json`: scripts npm e dependências principais (`next`, `react`, `react-dom`, `chart.js` e `react-confetti`). Consulte este arquivo para versões exatas.
- `app/layout.js`: Server Component raiz com `metadata` e carregamento de fontes via `next/font/google`.
- `app/globals.css`: estilos globais da interface retrô, página em construção e responsividade.
- `app/page.js`: Server Component dinâmico (`force-dynamic`) da página inicial (`/`) **"TabNews — Em Construção"**, que consulta o cabeçalho `x-pagination-total-rows` da API do TabNews (`https://www.tabnews.com.br/api/v1/contents?page=1&per_page=1`), renderiza `ConfettiBurst` e oferece links para o site oficial do TabNews e para `/investecal`.
- `app/ConfettiBurst.js`: Client Component (`'use client'`) que dispara uma animação única de confetes (`react-confetti`) após a hidratação, ajustando-se ao tamanho da viewport.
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

- Instalar dependências: `npm install`
- Ambiente de desenvolvimento: `npm run dev`
- Build de produção: `npm run build` (requer acesso à rede para baixar fontes via `next/font/google`)
- Iniciar servidor de produção: `npm run start`

## Notas Operacionais do Ambiente (Lições Aprendidas)

- **Medição de performance e navegador:**
  - Evitar o servidor MCP `chrome-devtools` (`navigate_page`) neste ambiente: ele apresentou travamentos indefinidos ignorando até o parâmetro `timeout`.
  - Alternativa validada: usar `/usr/bin/google-chrome` em modo headless (`--headless=new --no-sandbox --disable-gpu --disable-dev-shm-usage --remote-debugging-port=0`) fora do sandbox (`BypassSandbox: true`), conectando via Chrome DevTools Protocol (`WebSocket` nativo do Node.js).
- **Isolamento de rede e porta `3000`:**
  - Rodar `npm run start` dentro do sandbox padrão isola o `localhost:3000` de outros processos e bloqueia a API externa do TabNews (exibindo `"Indisponível no momento"`). Para simular a visita real com acesso à rede, iniciar o servidor com `BypassSandbox: true` e checar antes se a porta `3000` já está em uso (`EADDRINUSE`).
- **Git:** comandos de escrita no repositório (`git add`, `git commit`, `git push`) requerem `BypassSandbox: true` neste ambiente.

## Baseline de Performance da Home (`/`)

- **1ª visita (produção local, cache limpo, `1440×900`, sem throttling):**
  - Com API do TabNews ao vivo: TTFB `~455 ms`, FCP/LCP `~1.596 ms`, Load `~1.634 ms`, CLS `0`, TBT `~253 ms`.
  - Com fallback imediato (sem rede): TTFB `~72 ms`, FCP/LCP `~892 ms`, Load `~923 ms`, CLS `0`, TBT `~226 ms`.
- **Gargalos identificados:**
  - `app/page.js` usa `force-dynamic` + `cache: 'no-store'` sem timeout no `fetch` da API do TabNews, impactando diretamente o TTFB.
  - Volume de JS na home (`~730 KB` decodificados / `~222 KB` transferidos, incluindo `react-confetti`), gerando Long Tasks (`TBT > 200 ms`).
  - `app/layout.js` carrega 3 famílias de fontes Google (`~157 KB` em `.woff2`).
