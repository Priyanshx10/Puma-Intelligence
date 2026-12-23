# Commerce API

Java 21 / Spring Boot modular-monolith foundation for the PUMA Intelligence independent portfolio demo.

## Run locally

From the repository root, start the database and API:

```bash
docker compose --profile backend up --build postgres commerce-api
```

The API is available at `http://localhost:8080`.

Health: `GET /actuator/health`

Public catalogue: `GET /api/v1/catalog?q=running&category=Running&maxPrice=10000`

Register: `POST /api/v1/auth/register`

```json
{"email":"demo@example.com","password":"change-this-password"}
```

Login: `POST /api/v1/auth/login` with the same request body. Use the returned access token as a Bearer token for `GET /api/v1/me`.

## Configuration

Set `DATABASE_URL` (JDBC URL), `DATABASE_USERNAME`, `DATABASE_PASSWORD`, `JWT_SECRET` (at least 32 bytes), and `CORS_ALLOWED_ORIGINS`. Never commit real secrets. The default JWT secret is local-development-only.

Registration always creates the CUSTOMER role. There is deliberately no public admin registration route. Admin access must be granted through a controlled database operation after identity verification.

## Database

Flyway creates:
- Users and roles
- Products, variants and inventory
- Carts and cart items
- Orders and immutable order-line snapshots
- Human approval requests
- Full-text search index and pgvector knowledge-chunk table

The seed migration creates 12 fictional demo products and one sample variant per product. No live PUMA inventory or payment data is used.

## Tests

```bash
mvn -f backend/pom.xml verify
```

The test suite includes controller validation/security tests and a PostgreSQL Testcontainers integration test that applies migrations and verifies seeded catalogue data.
