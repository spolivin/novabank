<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="frontend/public/logos/Nova-Bank-Logo.svg">
  <source media="(prefers-color-scheme: light)" srcset="frontend/public/logos/Nova-Bank-Logo-Black.svg">
  <img src="frontend/public/logos/Nova-Bank-Logo-Black.svg" alt="NovaBank" width="360">
</picture>

<br />
<br />

[![CI (backend)](https://github.com/spolivin/novabank/actions/workflows/ci-backend.yml/badge.svg?branch=master)](https://github.com/spolivin/novabank/actions/workflows/ci-backend.yml)
[![CI (frontend)](https://github.com/spolivin/novabank/actions/workflows/ci-frontend.yml/badge.svg?branch=master)](https://github.com/spolivin/novabank/actions/workflows/ci-frontend.yml)

</div>

NovaBank is a demo online bank, built as a portfolio project. It has a public marketing
website, a sign-in area with a personal dashboard, and **Nova**, a chat assistant powered by
Claude that answers banking questions and can look up your transactions. All data is made up.

**[Live demo →](https://novabank-phi.vercel.app/)**

## Features

- Browse a marketing site covering accounts, cards, loans and business banking
- Sign up, log in and delete your account
- See your balance, monthly spending and transactions, set a savings goal and move money to savings
- Ask Nova about NovaBank's products or your own transactions, with chat history saved

## Tech stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind v4, deployed on Vercel
- **Backend:** FastAPI (Python 3.12), deployed with Docker on Railway
- **Data and AI:** Supabase (Postgres and auth), Claude API

## How it works

The React app talks to Supabase to sign you in, and to a FastAPI backend for data and chat.
The backend verifies each sign-in token and calls Claude.

- Only the backend can write transactions, accounts and chat history
- API routes that touch your data require a verified token
- Chat and data changes are rate limited

The code is split into [`frontend/`](frontend) and [`backend/`](backend).

## Local setup

**Prerequisites:** Node.js, Python 3.12+, [uv](https://docs.astral.sh/uv/), the Supabase CLI, and Docker (optional).

```bash
# 1. Install frontend + backend dependencies and pre-commit hooks
make install

# 2. Start the local Supabase instance
make db-start

# 3. Create env files and fill them in
cp frontend/.env.example frontend/.env
cp backend/.env.example  backend/.env

# 4. Run the frontend dev server
make dev

# 5. Run the backend (in a separate terminal)
make api-start
```

The only value requiring a real secret locally is `ANTHROPIC_API_KEY`. Local Supabase dev
keys are printed by `make db-status` once the instance is running.

Run the tests with `make test` (frontend) and `make api-test` (backend).

## More detail

- [Architecture](docs/ARCHITECTURE.md)
- [API endpoints and rate limits](docs/API.md)
- [Security design](docs/SECURITY-DESIGN.md)
- [Development: settings, testing and commands](docs/DEVELOPMENT.md)
