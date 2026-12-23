# System design

## Product boundary

PUMA Intelligence is an independent portfolio demonstration inspired by publicly observable sportswear retail workflows. It is not an official PUMA system. Product concepts, prices, inventory, carts and orders are synthetic.

## Current runtime

```text
Browser
  |
  v
Next.js App Router (Vercel target)
  |-- Storefront UI (React + TypeScript)
  |-- GET /api/catalog
  |     `-- in-memory synthetic catalogue + Pexels media metadata
  |-- POST /api/assistant
  |     |-- optional Gemini structured query extraction
  |     `-- validated filters -> deterministic catalogue search
  `-- GET /api/health
```

The shopping bag and checkout confirmation remain browser-local. There is no database, user authentication, real inventory, payment, shipment or order persistence in the current runtime.

## Target architecture: Java modular monolith

Implement a Java 21 / Spring Boot service as a modular monolith before considering microservices.

```text
Browser
  |
  v
Next.js storefront / BFF
  |
  v
Spring Boot REST API
  |-- Identity / authorization
  |-- Catalog
  |-- Inventory
  |-- Cart
  |-- Orders
  `-- Analytics
  |
  v
Neon PostgreSQL (free-tier showcase environment)
  `-- Flyway migrations
```

Next.js should own presentation, page composition and a thin backend-for-frontend boundary. Spring Boot should own business rules, validation, authorization, transactions and persistence.

## Module boundaries

- **Catalog:** products, categories, variants, pricing snapshots and product-media references.
- **Inventory:** stock by SKU/location, reservations and concurrency-safe mutations.
- **Cart:** authenticated cart ownership, quantity rules and price recalculation.
- **Orders:** idempotent order creation, immutable order-line snapshots and state transitions.
- **Identity:** authentication and role-based access control.
- **Analytics:** read models and operational summaries; do not mix analytics writes into checkout transactions.

Modules own their persistence and communicate through explicit application interfaces. Keep the first deployment a single Spring Boot process and a single Postgres database.

## Engineering rules

1. Controllers translate HTTP requests/responses; application services orchestrate use cases.
2. Business invariants live in domain/application services.
3. API DTOs are separate from JPA entities.
4. Money uses `BigDecimal`, never floating point.
5. Inventory changes are transactional and concurrency-safe.
6. Order creation is idempotent and uses an idempotency key.
7. Authorization and resource ownership are checked server-side.
8. Flyway owns schema evolution; Hibernate validates rather than creates schema.
9. External provider calls never occur inside long-running database transactions.
10. Secrets stay in environment variables or a secret manager; never commit credentials.

## AI conversational commerce target

The current Gemini route only interprets a user query into validated catalogue filters. It does not call tools autonomously.

Next steps:
1. Introduce Vercel AI SDK or a small provider adapter behind a server interface.
2. Expose safe catalogue tools such as `searchProducts`, `getProductDetails` and `compareProducts`.
3. Validate tool arguments on the server and enforce bounded result sizes.
4. Require explicit human confirmation for cart mutations and order placement.
5. Add SSE streaming for response progress and tool status.
6. Add trace IDs and an audit trail for tool invocations.

RAG and vector search should follow only when product knowledge cannot be served reliably by relational queries and filters. Start with PostgreSQL full-text search; introduce pgvector only with an evaluation set that demonstrates a measurable improvement. OpenSearch is a later option, not a required first step.

## Eventual checkout transaction

The eventual checkout command validates cart ownership and prices, checks and reserves stock, creates the order and order lines, records an outbox event, and updates cart state in one database transaction. Payment remains simulated until a separately scoped payment integration is approved.

## Free-tier deployment

See [free-tier deployment architecture](free-tier-deployment.md). Render Free is for showcase/testing only and has cold starts; Neon Free is suitable for a small portfolio database, not a production retail workload.
