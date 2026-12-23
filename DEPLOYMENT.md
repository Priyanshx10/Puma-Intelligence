# Deployment and local runtime

## Current runtime

The project currently runs as a Next.js 16 App Router application with:
- `GET /api/catalog` — deterministic, in-memory synthetic catalogue search.
- `POST /api/assistant` — optional server-side Gemini query understanding with rule-based fallback.
- `GET /api/health` — lightweight health response.
- Browser-local demo bag and fictional checkout confirmation.

There is no Java/Spring Boot service or PostgreSQL database connected yet. Do not treat the current demo bag or catalogue as production commerce persistence.

## Free-tier showcase architecture

| Layer | Suggested service | Cost target | Important limitation |
|---|---|---:|---|
| Frontend + Next.js routes | Vercel Hobby | $0 | Usage quotas; suitable for a personal portfolio demo |
| PostgreSQL (next backend phase) | Neon Free | $0 | 1 GB/project, 100 CU-hours/project/month, 5 GB egress/project; scales to zero |
| Java/Spring Boot API (next backend phase) | Render Free web service | $0 | Spins down after 15 minutes idle; cold start can take about a minute; not production-grade |
| CI | GitHub Actions | $0 target | Public-repo and account usage policies apply |
| Product photos | Pexels License | $0 | Use only within license terms; no implied endorsement |
| AI | Gemini API free tier, optional | $0 if eligible and within quota | Eligibility and quotas vary; deterministic fallback works without a key |
| Local containers | Docker Engine / Compose | $0 software cost | Requires local machine resources |

Read [the detailed free-tier architecture and limits](docs/architecture/free-tier-deployment.md). Free tiers have quotas and provider terms; this is a $0 design target, not a promise of unlimited availability.

## Vercel Hobby setup

1. Import `Priyanshx10/Puma-Intelligence` into your Vercel account/team.
2. Select the repository root as the project root and Next.js as the framework preset.
3. Use Node.js 22.x and `npm run build`.
4. Add `GEMINI_API_KEY` and optionally `GEMINI_MODEL` only if you choose to enable Gemini and your project has free-tier access. Never expose the key with a `NEXT_PUBLIC_` prefix.
5. Leave the key unset to keep the application fully usable with deterministic catalogue search.

The connected Vercel account currently does not show a project linked to this repository. Import/link it before expecting preview or production deployments.

## Local production container

Prerequisite: Docker Engine with Compose plugin.

```bash
docker compose up --build
```

Open `http://localhost:3000`. Stop with:

```bash
docker compose down
```

The image uses Next.js standalone output, a multi-stage Node 22 Alpine build and a non-root runtime user. The Gemini key is passed only at runtime through the environment.

## CI checks

GitHub Actions runs:
- `npm install` (the repository currently does not commit a package lockfile).
- `npm test` — catalogue unit tests.
- `npm run lint` — TypeScript validation.
- `docker build --tag puma-intelligence:ci .` — production container build, including the Next.js production build.

Dependabot checks npm and GitHub Actions dependencies weekly.

## Smoke checks after deployment

- `GET /api/health` returns `status: ok`.
- `GET /api/catalog` returns synthetic products and metadata.
- `GET /api/catalog?category=Running&maxPrice=9000` applies filters.
- The storefront renders on desktop and mobile.
- Product photos load from Pexels; if a remote photo fails, the original local SVG fallback is used.
- Product details link to the correct Pexels source page and identify photos as illustrative stock imagery.
- The assistant uses Gemini only when configured; otherwise it clearly falls back to deterministic search.
- Cart and checkout remain local-only demo behavior.

## Security notes

- Gemini credentials are server-only.
- API prompt and catalogue query inputs have length and value validation.
- Baseline security response headers are configured in `next.config.ts`.
- No payment, customer identity, or real inventory data is collected.
- Before a public production deployment, add persistent authentication, server-side authorization, abuse controls/rate limiting, database backups, integration/e2e tests and observability.
