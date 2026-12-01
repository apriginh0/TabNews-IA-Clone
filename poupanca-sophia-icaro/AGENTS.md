# AGENTS.md — Poupança de Sophia & Ícaro

Este arquivo serve como referência técnica e de domínio para qualquer agente de IA trabalhando no projeto **Poupança de Sophia & Ícaro**.

## Visão Geral

Aplicação web em **Next.js (App Router)** com visual retrô de caderneta bancária para simulação do rendimento de depósitos com **juros compostos** e **tabela regressiva de Imposto de Renda** ao longo de `1` a `600` meses.

## Arquitetura e Estrutura

- `package.json`: scripts npm e dependências principais (`next`, `react`, `react-dom` e `chart.js`). Consulte este arquivo para versões exatas.
- `app/layout.js`: Server Component raiz com `metadata` e carregamento de fontes via `next/font/google`.
- `app/globals.css`: estilos globais da interface retrô e responsividade.
- `app/page.js`: Client Component (`'use client'`) contendo formulários, validações, cálculos financeiros, tabela de extrato mensal e gráfico `Chart.js`.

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
