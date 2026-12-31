# Security

Security is treated as a first-class concern rather than an afterthought:

- **JWT verified via JWKS** — the signature is checked against Supabase's public key, not merely decoded; the audience and issuer must match this project, and `exp` and `sub` are required
- **Backend-only writes** — browsers hold the public anon key, so write privileges on `conversations`, `transactions` and `accounts` are revoked from `anon` and `authenticated`. Only the backend (service role) writes them, which keeps the message-length cap and rate limits impossible to bypass through Supabase's REST API
- **Rate limiting** — per-user limits on every mutating and AI endpoint (see [API surface](api.md))
- **Spoof-resistant client IP** — the rate-limit key reads the real client IP only from trusted proxy hops (`TRUSTED_PROXY_COUNT`); a forged `X-Forwarded-For` cannot mint a fresh bucket or shift another user's
- **Gated DB health probe** — `/health/db` can require an `X-Health-Token` secret (`HEALTH_CHECK_TOKEN`), returning `404` to anonymous callers before any database query runs
- **Transfers applied once** — a savings transfer carries a per-request id, unique per user in the database, so a connection retry that already reached Postgres returns the current figures instead of moving the money twice
- **No-store on reads** — `Cache-Control: no-store` on the health and history endpoints keeps responses out of intermediary caches
- **HTTP body cap** — requests over 32 KB are rejected with `413` before reaching any handler. The body is *measured*, not taken on trust: a declared `Content-Length` is rejected on the fast path, and chunked requests (which omit it) are caught by the measured backstop
- **Payload limits** — messages capped at 500 characters (Pydantic); 10 rows (5 turns) of history are replayed to Claude per request, and 200 rows loaded for display
- **API docs disabled** — `/docs`, `/redoc`, and `/openapi.json` return `404` in all environments
- **Security headers** — `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, and `Content-Security-Policy: default-src 'none'` on every response, including rejected ones
- **Browser CSP** — the frontend ships its own strict policy: no `unsafe-eval`, no inline scripts, `base-uri`/`form-action` locked, `frame-ancestors 'none'`, and `connect-src` pinned to the exact Supabase and backend hosts so a successful XSS would have nowhere to exfiltrate to
- **Service key stays server-side** — only the anon (publishable) key ships in the browser bundle
- **CORS allowlist** — permitted origins come from an environment variable, never hardcoded
- **Prompt hardening** — Nova is instructed to refuse off-topic requests, never reveal its instructions, and never solicit passwords or card numbers
- **No secrets in the repo** — enforced by `detect-secrets` in the pre-commit pipeline
