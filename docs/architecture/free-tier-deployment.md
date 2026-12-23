# Free-tier showcase architecture

## Design objective

Run an interview-demo version with a $0 recurring infrastructure target. This is not an unlimited or production-SLA design. Free-tier eligibility, limits and terms can change; verify them before deployment.

## Proposed hosted topology

```text
Browser
  |
  v
Vercel Hobby — Next.js storefront + BFF routes
  |-- optional Gemini API (function calling + embeddings)
  |
  v
Render Free — Java 21 / Spring Boot API
  |
  v
Neon Free — PostgreSQL + pgvector
```

OpenSearch is optional and intended for local Docker evaluation. PostgreSQL full-text search is the default and fallback, avoiding another hosted service and recurring cost.

## Services and constraints

| Layer | Service | Target cost | Limits / caveats |
|---|---|---:|---|
| Frontend and Next.js BFF | Vercel Hobby | $0 | Usage quotas; suitable for a personal portfolio demo |
| Java API | Render Free web service | $0 | Sleeps after inactivity; cold starts; not suitable for production SLAs |
| Database | Neon Free PostgreSQL | $0 | Storage, compute and egress quotas; scale-to-zero cold queries |
| Vector retrieval | pgvector extension on Neon | Included with DB | Shares database compute/storage/egress quotas |
| AI | Gemini API free tier | $0 if eligible | Account/project eligibility and model quotas vary; deterministic fallback works without key |
| Search | PostgreSQL full-text | Included | Good starting point for a small catalogue |
| Optional search evaluation | Local OpenSearch Docker profile | $0 software cost | Requires local RAM/CPU; do not deploy a paid managed cluster for this demo |
| CI | GitHub Actions | $0 target | Usage allowances and policy apply |
| Images | Pexels License | $0 | Attribution/source records included; no implied endorsement |

Provider references:
- Vercel Hobby: https://vercel.com/docs/plans/hobby
- Neon plans: https://neon.com/docs/introduction/plans
- Render free services: https://render.com/docs/free
- Gemini API: https://ai.google.dev/gemini-api/docs/get-started
- Pexels License: https://www.pexels.com/license/

## Local full-stack run

Copy `.env.example` to `.env`, set a local `JWT_SECRET` with at least 32 bytes and optionally add a Gemini API key. Then run:

```bash
docker compose --profile backend up --build
```

This starts the Next.js storefront, pgvector/PostgreSQL and Spring Boot API. Open:
- Storefront: http://localhost:3000
- Spring Boot API: http://localhost:8080
- API health: http://localhost:8080/actuator/health
- Next.js health: http://localhost:3000/api/health

To include optional OpenSearch:

```bash
docker compose --profile backend --profile search up --build
```

OpenSearch runs without its security plugin only in this isolated local showcase profile. Do not expose that service publicly.

Stop services with `docker compose --profile backend --profile search down`. Persistent local database/search data can be removed with `docker compose --profile backend --profile search down -v`.

## Hosted configuration

### Neon
1. Create a free Postgres project.
2. Enable the `vector` extension if it is not already enabled.
3. Set the JDBC connection URL on Render as `DATABASE_URL=jdbc:postgresql://...`, plus `DATABASE_USERNAME` and `DATABASE_PASSWORD`.
4. Flyway applies the schema and synthetic demo catalogue migrations at API startup.

### Render
1. Create a free web service from the repository.
2. Set root directory to `backend` and use the backend Dockerfile.
3. Set `DATABASE_URL`, `DATABASE_USERNAME`, `DATABASE_PASSWORD`, `JWT_SECRET`, `CORS_ALLOWED_ORIGINS`, and optional `GEMINI_API_KEY`.
4. Set `JWT_SECRET` to a unique random value of at least 32 bytes. Never use the local development default in a hosted environment.
5. Render free instances sleep when idle; expect cold starts.

### Vercel
1. Import `Priyanshx10/Puma-Intelligence` and select the repository root / Next.js.
2. Set Node.js 22.x.
3. Set `COMMERCE_API_URL` to the Render API base URL.
4. Set `GEMINI_API_KEY` and `GEMINI_MODEL` only if eligible for the Gemini free tier.
5. Keep `DATABASE_URL` and `JWT_SECRET` out of the Next.js environment unless required by a server-only deployment feature; the database credentials belong on the Java API.
6. Add the Vercel domain to Spring Boot `CORS_ALLOWED_ORIGINS`.

The connected Vercel account previously did not show a project linked to this repository. Import and link it before expecting a live deployment. No hosted project should be described as deployed until smoke tests pass.

## Free-tier cost guardrails

1. Leave Gemini optional; deterministic product search must continue without it.
2. Use Neon Free for the demo database and monitor storage, compute and egress.
3. Use PostgreSQL full-text search; start OpenSearch only locally when evaluating relevance.
4. Do not add paid Redis, hosted vector DB, managed OpenSearch, image CDN or paid observability.
5. Never commit secrets. Keep JWT and Gemini keys server-side.
6. Re-check all provider limits before a public showcase; free tiers do not guarantee unlimited capacity or production availability.

## Known limitations

- A custom domain may cost money.
- Gemini free-tier availability varies by account/project and quota.
- Render Free cold starts make the first API request slower after inactivity.
- Neon scale-to-zero can make the first database query slower.
- OpenSearch local mode disables its security plugin and must not be exposed publicly.
- The order flow is a synthetic PENDING_CONFIRMATION demo; no payment, shipment or real stock reservation is performed.
