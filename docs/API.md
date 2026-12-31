# API surface

All `/ai`, `/dashboard`, `/transactions` and `/users` routes require a valid Supabase JWT. Per-route rate limits are
enforced by SlowAPI.

| Method   | Endpoint        | Rate limit       | Description                                  |
| -------- | --------------- | ---------------- | -------------------------------------------- |
| `POST`   | `/ai/chat`      | 8 / min; 60 / day | Send a message to Nova and get a reply; Nova can search the caller's transactions (read-only) |
| `GET`    | `/ai/history`   | 10 / min         | Fetch recent conversation history (optional `?limit=` 1–200) |
| `DELETE` | `/ai/history`   | 5 / min          | Clear the caller's conversation history (`204`) |
| `GET`    | `/dashboard/summary` | 30 / min | Fetch the caller's balance, monthly spending, savings goal and amount saved |
| `PUT`    | `/dashboard/savings-goal` | 10 / min | Set the caller's savings goal; returns the refreshed summary |
| `POST`   | `/dashboard/savings-transfer` | 10 / min | Move money to or from savings; `409` if funds are insufficient |
| `GET`    | `/transactions` | 30 / min         | Fetch the caller's recent transactions, newest first (optional `?limit=` 1–50) |
| `DELETE` | `/users/me`     | 3 / hour         | Permanently delete the caller's account (`204`) |
| `GET`    | `/health/api`   | unlimited        | Liveness probe                               |
| `GET`    | `/health/db`    | 60 / min         | Readiness probe (checks DB; optionally token-gated) |

Limits are keyed per user (the `sub` claim), falling back to the caller's IP for
unauthenticated requests. That IP is read from the direct connection by default;
`X-Forwarded-For` is trusted only when `TRUSTED_PROXY_COUNT` is set to the number
of proxies in front of the app, so a client cannot forge its rate-limit identity
with a spoofed header. `/ai/chat` carries a daily cap as well as a per-minute one:
it is the only endpoint that spends money, so it is bounded on both axes. The
liveness probe is deliberately unlimited, since a `429` there would read as
"unhealthy" to the platform.
