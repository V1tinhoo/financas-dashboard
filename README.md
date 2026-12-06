# Finanças Dashboard

Painel de finanças pessoais em **Next.js** consumindo uma API REST própria. Layout responsivo, gráficos com **Recharts**, **dark mode** e **autenticação JWT** integrada.

**Stack:** Next.js 15 (App Router) · TypeScript · TailwindCSS · React Query · Recharts · next-themes · Sonner

> Deploy: _[link Vercel]_

## Funcionalidades

- **Autenticação** — login, cadastro e logout com JWT; rotas protegidas por middleware (redireciona para `/login?next=...`); sessão expirada (401) desloga automaticamente.
- **Visão geral** — card de saldo com evolução acumulada, KPIs com sparklines e variação vs. mês anterior, fluxo de caixa mensal, donut de despesas por categoria e transações recentes. Período 3/6/12 meses.
- **Transações** — CRUD completo com confirmação de exclusão e notificações (toasts), busca, filtros por tipo/categoria/mês, totais do filtro; ícone e cor por categoria; tabela no desktop e lista no mobile.
- **Relatórios** — evolução do saldo (resultado mensal + acumulado), barras por categoria de receitas e despesas, tabela de resumo mensal.
- **Dark mode** — claro / escuro / sistema, sem flash na carga; gráficos usam uma paleta categórica validada para daltonismo, com tons próprios para cada tema.
- **Responsivo** — sidebar no desktop, drawer no mobile.
- **React Query** — cache, `keepPreviousData` ao trocar filtros, invalidação automática de resumo e listas após mutações.

## Rodando localmente

```bash
npm install
cp .env.example .env.local   # opcional
npm run dev
```

Acesse http://localhost:3000 e clique em **“Explorar com conta demo”** (`demo@financas.dev` / `demo1234`).

## API

Por padrão o front usa a **API embutida** em `src/app/api` (route handlers do Next.js, dados em memória com seed de demonstração). Para consumir a sua API própria, defina:

```
NEXT_PUBLIC_API_URL=https://sua-api.com
```

A API precisa expor os endpoints abaixo (JSON, autenticação via `Authorization: Bearer <token>`) e permitir CORS para o domínio do front:

| Método | Rota | Corpo / Query | Resposta |
| --- | --- | --- | --- |
| POST | `/auth/login` | `{ email, password }` | `{ token, user }` |
| POST | `/auth/register` | `{ name, email, password }` | `{ token, user }` |
| GET | `/auth/me` | — | `User` |
| GET | `/transactions` | `?type&category&month=YYYY-MM&q` | `Transaction[]` |
| POST | `/transactions` | `NewTransaction` | `Transaction` |
| PUT | `/transactions/:id` | `NewTransaction` | `Transaction` |
| DELETE | `/transactions/:id` | — | `204` |
| GET | `/summary` | `?months=6` | `Summary` |
| GET | `/categories` | — | `{ income: string[], expense: string[] }` |

Os tipos estão em [`src/lib/types.ts`](src/lib/types.ts). Erros devem retornar `{ message }` com o status HTTP adequado.

## Deploy na Vercel

1. Suba o repositório no GitHub e importe na Vercel (framework detectado automaticamente).
2. Variáveis de ambiente: `JWT_SECRET` (obrigatório se usar a API embutida) e, opcionalmente, `NEXT_PUBLIC_API_URL`.

> A API embutida guarda dados em memória: alterações duram enquanto a instância serverless estiver ativa. É ideal para demonstração; para persistência real use sua API.

## Estrutura

```
src/
├── app/
│   ├── (auth)/         login e cadastro
│   ├── (app)/          dashboard, transações, relatórios (área autenticada)
│   ├── api/            API embutida (mock com JWT)
│   ├── layout.tsx      fontes, metadata, providers
│   └── providers.tsx   React Query + next-themes
├── components/         shell, gráficos (Recharts), formulários e UI
├── hooks/              use-auth, use-finance (React Query)
├── lib/                cliente HTTP, tipos, formatação, servidor mock
└── middleware.ts       proteção de rotas
```

## Scripts

| Script | Descrição |
| --- | --- |
| `npm run dev` | servidor de desenvolvimento |
| `npm run build` | build de produção |
| `npm run start` | servir o build |
| `npm run typecheck` | checagem de tipos |
