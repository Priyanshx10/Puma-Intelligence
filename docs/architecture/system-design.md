# System design — V0

## Product boundary
PUMA Intelligence is an independent portfolio demonstration. It is not an official PUMA system and uses synthetic catalogue, cart, inventory and order data.

## V0 topology
- Next.js storefront and operations UI
- Java 21 / Spring Boot REST API planned as a separate application
- PostgreSQL as the future source of truth
- Flyway for schema evolution
- Vercel for the frontend; backend deployment selected after API implementation

The current V0 frontend is intentionally a client-side demonstration. The browser-local bag is not durable commerce persistence and must not be described as a production checkout.

## Modular monolith boundary
The backend will start as a modular monolith, not distributed microservices:
- identity
- catalog
- inventory
- cart
- orders
- analytics
- shared infrastructure

Modules own their persistence. Cross-module use should happen through explicit application interfaces.

## Non-negotiable engineering rules
1. Controllers only translate HTTP requests and responses.
2. Business rules live in application/domain services.
3. API DTOs are not JPA entities.
4. Money uses decimal types, never floating-point.
5. Inventory changes are transactional and concurrency-safe.
6. Checkout creation is idempotent.
7. Authorization is enforced server-side.
8. Database changes use Flyway; Hibernate validates rather than creates schema.
9. AI / RAG is deliberately excluded from V0 and considered only after the deployed baseline is stable.

## Checkout target transaction
The eventual checkout command validates cart ownership and prices, checks stock, reserves inventory, creates an order and order lines, writes an outbox event, and updates cart state in one database transaction. Payment remains simulated until a separately scoped payment integration is approved.
