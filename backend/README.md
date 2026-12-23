# Commerce API

Java 21 / Spring Boot 3.5 modular-monolith foundation for the independent PUMA Intelligence portfolio demo.

## Run the complete local stack

From the repository root, copy `.env.example` to `.env`, set a local JWT secret (at least 32 bytes), then run:

```bash
docker compose --profile backend up --build
```

Optional OpenSearch:

```bash
docker compose --profile backend --profile search up --build
```

The API is available at `http://localhost:8080`; health is `GET /actuator/health`.

## API surface

| Endpoint | Purpose | Access |
|---|---|---|
| `GET /api/v1/catalog` | Product search/filter | Public |
| `GET /api/v1/search?q=running` | OpenSearch or PostgreSQL full-text search | Public |
| `POST /api/v1/auth/register` | Register CUSTOMER account | Public |
| `POST /api/v1/auth/login` | Issue short-lived JWT | Public |
| `GET /api/v1/me` | Current user identity | Authenticated |
| `GET /api/v1/cart` | Read server cart | Authenticated |
| `POST /api/v1/cart/items` | Explicit cart addition | Authenticated |
| `GET /api/v1/orders` | List demo orders | Authenticated |
| `POST /api/v1/assistant/tools/execute` | Allow-listed read-only catalogue tools | Public, bounded and audited |
| `POST /api/v1/assistant/approvals` | Create pending cart/order action | Authenticated |
| `POST /api/v1/assistant/approvals/{id}/decision` | Approve/reject owned action | Authenticated |
| `POST /api/v1/admin/knowledge` | Ingest RAG knowledge chunks | ADMIN |
| `POST /api/v1/knowledge/search` | pgvector semantic retrieval | Authenticated |
| `POST /api/v1/admin/search-index/rebuild` | Rebuild optional OpenSearch index | ADMIN |

Register example:

```json
{"email":"demo@example.com","password":"change-this-password"}
```

Registration always creates CUSTOMER. There is no public admin-registration endpoint. Admin privileges must be granted through a controlled database operation after verifying the account.

## Security

- BCrypt password hashing.
- JWT bearer access tokens; the Next.js BFF stores them in HttpOnly, SameSite=Lax cookies.
- JWT `role` claims map to Spring `ROLE_*` authorities.
- CUSTOMER and ADMIN access are enforced server-side.
- Assistant mutations are owner-scoped, expire after 10 minutes and execute only after approval.
- Gemini keys are server-side only.
- No payment details are collected and no real payment is processed.

The local JWT secret is not safe for a hosted deployment. Set a unique random `JWT_SECRET` (32+ bytes).

## Database

Flyway migrations create:
- Users and roles
- Products, variants and inventory
- Carts and cart items
- Orders and immutable order-line snapshots
- Assistant approvals and tool audit history
- PostgreSQL full-text search vector
- pgvector 768-dimensional knowledge chunks and HNSW index

The seed migration inserts 12 fictional products and size variants. It does not use live PUMA inventory.

## AI / retrieval / search

- Gemini function calling exposes product search, details and comparisons.
- RAG uses Gemini `gemini-embedding-001` with 768-dimensional vectors and pgvector cosine distance.
- Knowledge ingestion is admin-only; an empty knowledge base returns no retrieval context.
- PostgreSQL full-text search is the default search engine.
- OpenSearch is optional and intended for local Docker experiments; PostgreSQL remains the fallback.

## Tests

```bash
mvn -B -f backend/pom.xml verify
```

The suite includes controller validation tests, JWT/RBAC access tests, a PostgreSQL migration/catalogue integration test and a cart/idempotent-demo-order workflow test. CI provides a pgvector PostgreSQL service so the database integration tests do not depend on Testcontainers or a Docker socket.
