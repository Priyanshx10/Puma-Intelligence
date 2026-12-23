# PUMA Full Stack Software Engineer — portfolio alignment

This project is an independent portfolio demonstration inspired by public sportswear commerce workflows. It is not affiliated with PUMA and must never be presented as PUMA employment, client work or an internal PUMA system.

## Role alignment

| Job requirement | Current evidence | Status |
|---|---|---|
| React, TypeScript, JavaScript | Next.js App Router, React components, TypeScript | Implemented |
| Responsive and accessible frontend | Responsive storefront, keyboard handling, focus states, reduced-motion support | Implemented; expand automated accessibility coverage |
| Reusable UI / design systems | Shared CSS tokens and repeated UI patterns | Partial; extract tested reusable components |
| REST APIs | `GET /api/catalog`, `POST /api/assistant`, `GET /api/health` | Implemented with in-memory data |
| Backend Java / Spring Boot | Not yet present | Gap |
| PostgreSQL / relational persistence | Not yet connected | Gap |
| AI-powered conversational UX | Gemini structured query extraction with deterministic fallback | Partial |
| Agentic tool calling / human-in-the-loop | Not yet implemented | Gap |
| Streaming / SSE | Not yet implemented | Gap |
| RAG / vector search | Not yet implemented | Gap |
| OpenSearch / Elasticsearch | Not yet implemented | Gap |
| Docker | Multi-stage production Dockerfile and Compose workflow | Implemented |
| CI/CD | GitHub Actions tests, type-check and Docker build; Dependabot | Implemented |
| Automated testing | Seven catalogue unit tests | Partial; add API integration and browser e2e tests |
| Cloud deployment | Vercel Hobby is the target; repository is not linked to the connected Vercel project | Not verified |
| Security / operations | Server-only Gemini key, input validation, baseline security headers, health endpoint | Partial; add auth/RBAC, rate limiting, audit logs and observability |

## Technology currently implemented

- Next.js 16 App Router
- React 19
- TypeScript 5.9
- Node.js 22 runtime
- Next.js Route Handlers
- Google Gemini REST API (optional; server-side key)
- Synthetic in-memory catalogue
- Pexels stock photography with source and photographer metadata
- Browser `localStorage` demo bag
- Node.js native test runner
- TypeScript compiler checks
- GitHub Actions
- Docker and Docker Compose

## Prioritized engineering roadmap

### Priority 1 — Java backend and persistence

1. Add a Java 21 / Spring Boot modular monolith.
2. Implement catalogue, product variants and inventory REST APIs.
3. Add Neon PostgreSQL and Flyway migrations.
4. Add validation, exception mapping, OpenAPI and repository/service separation.
5. Add JUnit 5, Mockito and Testcontainers tests.
6. Migrate the Next.js catalogue client to the Spring Boot API while preserving the storefront.

### Priority 2 — Conversational commerce

1. Introduce Vercel AI SDK or a provider-neutral adapter.
2. Add safe tools: product search, product details, comparison and availability lookup.
3. Validate all tool arguments server-side.
4. Add explicit user confirmation before cart or order mutations.
5. Add SSE streaming and tool-progress events.
6. Add a trace ID and audit record for each tool execution.

### Priority 3 — production engineering

1. Add authentication and RBAC.
2. Add API rate limits, request correlation IDs and structured logs.
3. Add Playwright browser tests and API integration tests.
4. Add metrics and error monitoring with free/self-hosted options where practical.
5. Add PostgreSQL full-text search; evaluate pgvector/RAG only with a measurable retrieval-quality test.
6. Evaluate OpenSearch only when catalogue scale or relevance requirements justify another service.

## Honest interview narrative

> I built an independent sportswear commerce prototype with a responsive React/TypeScript storefront, catalogue REST API, optional Gemini-based natural-language filter extraction, product discovery, and a local demo cart. I containerized the Next.js app, added a health endpoint and security headers, and set up GitHub Actions to run unit tests, TypeScript checks and a production Docker build. My next milestone is moving catalogue and commerce business logic into a Java/Spring Boot modular monolith backed by PostgreSQL.

Do not claim Java/Spring Boot, PostgreSQL, microservices, RAG, OpenSearch, agentic tool calling, production checkout or production deployment until those features are implemented and tested.
