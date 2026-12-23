# PUMA Full Stack Software Engineer — portfolio alignment

This is an independent portfolio demonstration inspired by public sportswear commerce workflows. It is not affiliated with PUMA and must not be presented as PUMA employment, client work or an internal PUMA system.

## Role alignment

| Job requirement | Current evidence | Status |
|---|---|---|
| React, TypeScript, JavaScript | Next.js App Router, React components, TypeScript | Implemented |
| Responsive and accessible frontend | Responsive storefront, keyboard handling, focus states, reduced-motion support | Implemented; expand automated accessibility coverage |
| Reusable UI / design systems | Shared CSS tokens, reusable assistant/account components | Partial |
| REST API development | Next.js Route Handlers and Spring Boot REST endpoints | Implemented |
| Java / Spring Boot | Java 21, Spring Boot 3.5, controllers, services, validation | Implemented foundation |
| PostgreSQL / relational persistence | PostgreSQL, Flyway, JPA/JDBC, product variants, inventory, cart, orders | Implemented foundation; hosted Neon not configured |
| AI conversational UX | Gemini function calling for product search/details/compare | Implemented; live provider calls require key |
| Agentic tool calling | Allow-listed read-only tools, validated args, bounded tool loop and audit table | Implemented |
| Streaming interactions | SSE status/result events consumed by the assistant UI | Implemented; not token-by-token streaming |
| Human-in-the-loop | Owner-scoped expiring approval requests; explicit confirmation gates cart/order mutations | Implemented |
| RAG / pgvector | Gemini embeddings, 768-dim pgvector chunks and cosine retrieval; admin-only ingestion | Implemented foundation; requires API key and knowledge ingestion |
| OpenSearch / Elasticsearch | Optional OpenSearch adapter, admin index rebuild, PostgreSQL full-text fallback | Implemented optional integration; local Docker showcase only |
| Docker | Multi-stage Next.js and Spring Boot images; Compose profiles | Implemented |
| CI/CD | GitHub Actions for Node and Java checks, database-backed integration test; Dependabot | Implemented; latest run must be green before release |
| Automated testing | 7 Node catalogue tests, Spring MVC/security tests, PostgreSQL integration test | Implemented foundation; Playwright and load tests remain |
| Authentication / RBAC | BCrypt, JWT, HttpOnly cookie proxy, CUSTOMER/ADMIN authorities | Implemented foundation; add rate limiting and recovery flows |
| Cloud deployment | Vercel/Render/Neon free-tier topology documented | Not yet verified; provider projects and secrets must be configured |
| Security / operations | Validation, JWT, role checks, approval ownership/expiry, security headers, health endpoint | Partial; add rate limiting, tracing, structured logs and monitoring |

## Technology currently implemented

- **Frontend:** Next.js 16, React 19, TypeScript 5.9, custom CSS.
- **Backend:** Java 21, Spring Boot 3.5, Spring MVC, Spring Security, JPA/JDBC.
- **Database:** PostgreSQL 16, Flyway, full-text search, pgvector.
- **Authentication:** BCrypt, JWT access tokens, HttpOnly cookies, CUSTOMER/ADMIN RBAC.
- **AI:** Gemini REST function calling, product search/detail/compare tools, deterministic fallback.
- **Streaming and approval:** SSE status/result events, human-confirmed cart/order action workflow.
- **RAG:** Gemini embedding endpoint, 768-dimensional vector storage and cosine retrieval.
- **Search:** PostgreSQL full-text default, optional OpenSearch.
- **Infrastructure:** Docker, Compose, GitHub Actions, Dependabot.
- **Testing:** Node test runner, JUnit 5, Spring MVC tests and PostgreSQL integration test.

## Remaining engineering work

1. Add request rate limiting, account lockout and password reset flows.
2. Add request IDs, structured logs, traces and actionable metrics.
3. Add Playwright end-to-end tests and accessibility checks.
4. Configure Neon, Render and Vercel free-tier projects; test hosted cold starts and connection limits.
5. Add a curated knowledge corpus and retrieval evaluation dataset for RAG.
6. Add token-level streaming if needed; current SSE sends progress and final result events.
7. Add OpenSearch relevance tests and keep it disabled unless it improves measured results.
8. Add production-grade stock reservation expiry and order cancellation before presenting the order workflow as real commerce.

## Honest interview narrative

> I built an independent sportswear commerce demo with a responsive Next.js/React/TypeScript storefront and a Java 21 Spring Boot backend backed by PostgreSQL and Flyway. I implemented JWT authentication and role-based authorization, catalogue and cart APIs, and an AI shopping assistant that uses Gemini function calling with bounded read-only tools. I added SSE progress updates and a human approval gate before cart or demo-order mutations. For retrieval, I integrated Gemini embeddings with pgvector and kept PostgreSQL full-text search as the default, with optional OpenSearch. I containerized the application and added GitHub Actions checks and database-backed tests.

Only claim a hosted deployment or live Gemini/RAG/OpenSearch integration after configuring credentials and verifying the complete flow. Do not claim production payments, live PUMA inventory, microservices, or official PUMA affiliation.
