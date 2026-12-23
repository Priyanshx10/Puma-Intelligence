# Deployment and local runtime

## Current application

- Next.js 16 storefront and BFF routes.
- Spring Boot 3.5 / Java 21 commerce API.
- PostgreSQL with Flyway migrations and pgvector extension.
- JWT authentication, role-based access and server-side approval workflow.
- Gemini function calling, SSE status/result stream and deterministic fallback.
- PostgreSQL full-text search; optional OpenSearch.
- Demo-only order lifecycle; no payment or shipment integration.

## Local full-stack startup

Copy `.env.example` to `.env`, set a unique local `JWT_SECRET` (32+ bytes), and optionally set `GEMINI_API_KEY`.

Start the storefront, Postgres and Spring Boot API:

```bash
docker compose --profile backend up --build
```

Add local OpenSearch when evaluating the optional search integration:

```bash
docker compose --profile backend --profile search up --build
```

Endpoints:
- Storefront: `http://localhost:3000`
- Next health: `GET /api/health`
- Spring health: `GET http://localhost:8080/actuator/health`
- Catalogue: `GET http://localhost:8080/api/v1/catalog`
- Search: `GET http://localhost:8080/api/v1/search?q=running`

Stop containers with `docker compose --profile backend --profile search down`. Add `-v` only when intentionally deleting local database/search volumes.

## Authentication and approvals

- Register: `POST /api/auth/register` through the Next.js BFF.
- Login: `POST /api/auth/login`.
- The BFF stores the access token in an HttpOnly, SameSite=Lax cookie.
- The public registration endpoint always creates CUSTOMER. It cannot create an ADMIN.
- Admin-only knowledge ingestion: `POST /api/v1/admin/knowledge`.
- Admin-only OpenSearch index rebuild: `POST /api/v1/admin/search-index/rebuild`.
- Assistant cart actions create an expiring approval. A signed-in user must explicitly approve before the backend mutates the server cart.
- Demo order approval records a PENDING_CONFIRMATION order. It does not process payment or ship goods.

To create a demo admin, use a controlled database operation after verifying the account identity; do not expose a public admin registration flow.

## Environment variables

Frontend / Next.js:
- `COMMERCE_API_URL`: Spring Boot base URL. If absent/unavailable, catalogue search falls back to the in-memory demo catalogue.
- `GEMINI_API_KEY`: optional server-only key for Gemini tool calling.
- `GEMINI_MODEL`: optional model identifier (default `gemini-2.5-flash`).

Spring Boot:
- `DATABASE_URL`: JDBC URL for PostgreSQL.
- `DATABASE_USERNAME`, `DATABASE_PASSWORD`.
- `JWT_SECRET`: unique random secret, at least 32 bytes; never use the local default in hosted environments.
- `CORS_ALLOWED_ORIGINS`: comma-separated allowed storefront origins.
- `GEMINI_API_KEY`: optional key for embedding generation and RAG.
- `OPENSEARCH_URL`, `OPENSEARCH_USERNAME`, `OPENSEARCH_PASSWORD`: optional search integration.

Do not commit credentials or use `NEXT_PUBLIC_` for secrets.

## Hosted free-tier setup

See [free-tier deployment architecture](docs/architecture/free-tier-deployment.md). Suggested showcase setup:
- Vercel Hobby for Next.js.
- Render Free for Spring Boot (cold starts expected).
- Neon Free for PostgreSQL + pgvector.
- PostgreSQL full-text search as default; OpenSearch only local/optional.
- Gemini free tier only if your account/project is eligible.

The connected Vercel account previously did not show a project linked to this repository. Import/link the project and configure its environment before expecting preview or production deployments. No hosted environment is currently verified.

## CI and test coverage

GitHub Actions checks:
- Node catalogue tests.
- TypeScript validation.
- Next.js production Docker build.
- Java 21 Maven verification.
- PostgreSQL-backed Flyway, catalogue and cart/order integration tests using a pgvector Postgres service.

Run locally:
```bash
npm test
npm run lint
mvn -B -f backend/pom.xml verify
```

## Smoke tests

1. `GET /api/health` returns `status: ok`.
2. `GET /api/v1/catalog` returns the 12 fictional products after Flyway migrations.
3. `GET /api/v1/search?q=running` returns PostgreSQL full-text results.
4. Register and log in; verify `GET /api/v1/me` with the HttpOnly session.
5. Ask the assistant to find and compare products; verify tool execution and SSE result events.
6. Request a cart addition, then approve it explicitly; verify `GET /api/v1/cart`.
7. Create and approve a demo order with an idempotency key; verify replay does not duplicate it.
8. As ADMIN, ingest a knowledge document and query RAG; confirm retrieval is disabled without a Gemini key.
9. If OpenSearch is enabled, rebuild its index and compare its results with PostgreSQL fallback.

## Production boundary

This is a portfolio showcase, not production retail software. Before a real production launch, add rate limiting, password reset/recovery, refresh-token rotation, request tracing, structured logs, alerting, backup/restore drills, stronger concurrency/stock reservation rules, end-to-end tests, security review and a real payment integration.
