# Architecture

The frontend and backend are **fully separated** and communicate over a single, verified
trust boundary:

```mermaid
%%{init: {"theme":"base","themeVariables":{"edgeLabelBackground":"#eef2ff","lineColor":"#6366f1"}}}%%
flowchart LR
    subgraph browser["Browser (React)"]
        sdk["Supabase JS"]
        req["fetch + Bearer"]
    end

    subgraph backend["FastAPI backend"]
        jwt["verify_jwt (JWKS)"]
        nova["Claude API client (Nova)"]
    end

    subgraph external["External"]
        auth["Supabase Auth (GoTrue)"]
        db[("Supabase Postgres<br/>conversations, transactions,<br/>accounts")]
        anthropic["Anthropic"]
    end

    sdk -- auth --> auth
    auth -- JWT --> sdk
    sdk --> req
    req -- "Authorization: Bearer" --> jwt
    jwt --> db
    jwt --> nova
    nova --> anthropic

    classDef client fill:#dbeafe,stroke:#2563eb,stroke-width:1.5px,color:#1e3a5f
    classDef server fill:#fef3c7,stroke:#d97706,stroke-width:1.5px,color:#5c3d0a
    classDef vendor fill:#ede9fe,stroke:#7c3aed,stroke-width:1.5px,color:#3c1d7a
    classDef store  fill:#d1fae5,stroke:#059669,stroke-width:1.5px,color:#064e3b

    class sdk,req client
    class jwt,nova server
    class auth,anthropic vendor
    class db store

    style browser  fill:#f8fafc,stroke:#94a3b8,stroke-width:1px,color:#0f172a
    style backend  fill:#fffbeb,stroke:#94a3b8,stroke-width:1px,color:#0f172a
    style external fill:#faf5ff,stroke:#94a3b8,stroke-width:1px,color:#0f172a

    linkStyle 0,1,2,4,5,6 stroke:#6366f1,stroke-width:2px,color:#312e81
    linkStyle 3 stroke:#ef4444,stroke-width:2.5px,color:#7f1d1d
```

- The browser authenticates **directly** with Supabase and receives a JWT. That token is
  forwarded to FastAPI on every request as a `Bearer` credential.
- The backend **verifies the JWT signature** against Supabase's JWKS endpoint — it trusts
  the cryptographic signature, never the client's claim of who it is.
- Chat turns are persisted to a `conversations` table keyed by user ID. On each message the
  service records the user turn, replays recent history to Claude, and stores the reply —
  with orphan-cleanup if the model call fails.
- The system prompt grounds Nova in NovaBank's product catalogue and company data, and uses
  **prompt caching** to cut token cost on repeat turns.
- Every request is tagged with a short request ID and emitted as one canonical structured
  log line (JSON or human-readable), with noisy third-party HTTP loggers quieted by default.
- **All I/O on the request path is non-blocking.** The Anthropic and Supabase clients are
  the async variants, created once in the app's `lifespan`, handed to endpoints through
  FastAPI dependency injection (`Depends`), and closed on shutdown — so connection pools
  are bound to the serving event loop and no request is offloaded to a worker thread.
