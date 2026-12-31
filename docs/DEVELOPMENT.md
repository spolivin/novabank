# Development

Start with the [local setup](../README.md#local-setup) in the README.

## Optional backend settings

- `ANTHROPIC_MODEL` — Claude model ID Nova uses (defaults to `claude-sonnet-4-6`), so a model
  change needs no code change.
- `JWT_ISSUER` — the `iss` claim the backend expects in Supabase tokens. It defaults to
  `<SUPABASE_URL>/auth/v1`, which is correct for `make api-start` and for a standard hosted
  project. Set it only when the URL the backend reaches Supabase on differs from the one
  Supabase signs tokens with: `make api-docker` does this for you (the container uses
  `host.docker.internal`, tokens say `127.0.0.1`), and a Supabase custom domain needs it too.
  A mismatch shows up as `401 Invalid token` on every request.

## Project layout

```
novabank/
├── frontend/                 # React 19 + Vite SPA
│   └── src/
│       ├── pages/            # Marketing pages, Login/Signup, Dashboard
│       ├── components/       # ui/, sections/, layout/
│       ├── context/          # Auth provider
│       ├── hooks/            # usePageTitle, ...
│       ├── lib/              # api.ts, supabase.ts
│       └── test/             # Vitest suites
├── backend/                  # FastAPI service
│   ├── routers/              # ai, dashboard, transactions, user, health
│   ├── services/             # ai.py — Claude + persistence; ai_tools.py — Nova's read-only data tools
│   ├── schemas/              # Pydantic request/response models
│   ├── dependencies/         # auth (JWKS), limiter, async Supabase + Anthropic clients
│   ├── data/                 # products.json, company.json (grounding)
│   ├── tests/                # pytest suites
│   └── Dockerfile
└── Makefile                  # dev / db / api task shortcuts
```

## Testing & quality

- **Backend** — `pytest` suite covering auth, rate limiting, body limits, logging, chat, history, and the client lifespan/injection wiring (`make api-test`)
- **Frontend** — `Vitest` + Testing Library suites for auth flows, the dashboard, and the AI assistant (`make test`)
- **Reproducible image builds** — the backend image installs from the committed `uv.lock` with a pinned uv version (`uv sync --locked`, dev dependencies omitted) and runs as a non-root user
- **CI** — separate GitHub Actions workflows for backend and frontend on every push
- **Pre-commit** — trailing-whitespace, EOF, merge-conflict, large-file and JSON/YAML checks, secret detection, Ruff format + lint, and Conventional Commits enforcement

Install hooks manually if needed:

```bash
cd backend && uv sync && uv run pre-commit install && uv run pre-commit install --hook-type commit-msg
```

Commit messages follow [Conventional Commits](https://www.conventionalcommits.org/):

```
type(scope): description
# types: feat, fix, refactor, chore, docs, style, test, perf, ci
```

## Command reference

| Command                  | Description                              |
| ------------------------ | ---------------------------------------- |
| `make dev`               | Start the frontend dev server            |
| `make build`             | Production build of the frontend         |
| `make lint`              | ESLint                                   |
| `make test`              | Frontend unit tests (Vitest)             |
| `make install`           | Install all deps + pre-commit hooks      |
| `make pre-commit`        | Run all hooks against the whole codebase |
| `make db-start` / `db-stop` | Start / stop local Supabase           |
| `make db-status`         | Show local Supabase keys and URLs        |
| `make db-reset`          | Reset the local database                 |
| `make api-start`         | Run the FastAPI backend (uvicorn)        |
| `make api-test`          | Run backend tests (pytest)               |
| `make api-format`        | Ruff format                              |
| `make api-lint`          | Ruff lint + autofix                      |
| `make api-build`         | Build the backend Docker image           |
| `make api-docker`        | Run the containerised backend            |
| `make api-logs`          | Tail Docker container logs               |
| `make api-grep q=error`  | Filter container logs by keyword         |
| `make api-stop`          | Stop the Docker container                |
