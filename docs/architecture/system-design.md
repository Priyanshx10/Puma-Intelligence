# System design

## Product boundary

PUMA Intelligence is an independent portfolio demonstration inspired by publicly observable sportswear retail workflows. It is not an official PUMA system. Product concepts, prices, customers, stock, carts and orders are synthetic.

## Current runtime

```text
Browser
  |
  v
Next.js App Router (storefront + BFF)
  |-- /api/catalog ------------------------+
  |-- /api/auth/* -> HttpOnly session      |
  |-- /api/assistant/stream -> Gemini      |
  |       |-- search_products              |
  |       |-- get_product_details          |
  |       |-- compare_products             |
  |       `-- search_knowledge (signed in) |
  |                                        |
  v                                        v
Spring Boot 3.5 / Java 21 REST API <--- optional COMMERCE_API_URL
  |-- Identity / JWT / RBAC
  |-- Catalog / variants
  |-- Inventory lookup
  |-- Cart / demo orders
  |-- Human approval workflow
  |-- Assistant tool audit
  |-- PostgreSQL full-text search
  |-- Gemini embeddings -> pgvector RAG
  `-- Optional OpenSearch adapter
             |
             v
       PostgreSQL + pgvector
```

If the Spring Boot URL is not configured or unavailable, the Next.js catalogue endpoint falls back to the synthetic in-memory catalogue. The assistant falls back to deterministic product search when Gemini is unavailable. The browser still has a separate local demo bag; assistant-approved actions write to the authenticated server cart.

## Modular monolith boundaries

- **Identity:** users, BCrypt password hashes, JWT issuance, CUSTOMER/ADMIN roles.
- **Catalog:** products, categories, variants, price and media references.
- **Inventory:** demo stock availability by variant.
- **Cart:** authenticated cart ownership and quantity limits.
- **Orders:** idempotent PENDING_CONFIRMATION demo orders with immutable item snapshots; no payment.
- **Assistant:** allow-listed read-only tools, tool audit and explicit approval requests.
- **Knowledge:** document chunks, embeddings and semantic retrieval.
- **Search:** PostgreSQL full-text search with optional OpenSearch adapter.

Keep these modules in one Spring Boot process and one PostgreSQL database for the showcase. Do not split into microservices before there is a measured scaling or ownership need.

## Security and transaction rules

1. Controllers translate HTTP; application services own business behavior.
2. API DTOs are separate from persistence entities.
3. Money uses `BigDecimal`, never floating point.
4. Passwords use BCrypt; JWT secrets are server-side and at least 32 bytes.
5. Public registration can only create CUSTOMER accounts; ADMIN is provisioned out-of-band.
6. Resource ownership is checked for carts, orders and approvals.
7. Assistant tools are read-only; tool names and arguments are allow-listed and bounded.
8. AI-proposed cart/order mutations create expiring pending approvals; the backend executes only after the owner approves.
9. Order creation uses a per-user idempotency key; it creates only a synthetic PENDING_CONFIRMATION record.
10. Flyway owns schema evolution; Hibernate validates rather than creates schema.
11. No external model call runs inside a database transaction.

## AI tool calling and streaming

Gemini receives a bounded tool schema for product search, product details, product comparison and authenticated knowledge retrieval. The server validates tool names/arguments, executes only the allow-listed operations and limits the tool loop. Tool runs are persisted to an audit table. Cart and order mutations are never exposed as autonomous model tools.

The assistant stream uses SSE events for progress and final result. It is event-streaming, not token-by-token streaming. Token streaming can be a later UX improvement.

## RAG and search

- Knowledge ingestion is ADMIN-only.
- Gemini `gemini-embedding-001` produces 768-dimensional embeddings.
- PostgreSQL pgvector stores vectors and retrieves by cosine distance.
- Search results include source metadata; only ingested documents can be retrieved.
- PostgreSQL full-text search is the default catalogue search.
- OpenSearch is optional, locally hosted for the portfolio demo, and can be rebuilt by an ADMIN. PostgreSQL remains the fallback.

## Eventual production boundary

Before any real retail use, add rate limiting, account recovery, refresh-token rotation, robust inventory reservation expiry/cancellation, request tracing, structured logs, monitoring, backups, security review, load tests and a payment provider. The current demo order API does not process payments or shipments.

## Free-tier deployment

See [free-tier deployment architecture](free-tier-deployment.md). The proposed hosted setup is Vercel Hobby + Render Free + Neon Free, subject to cold starts and quotas. A hosted deployment has not yet been verified.
