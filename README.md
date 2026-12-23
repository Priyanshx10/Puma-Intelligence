# PUMA Intelligence

<p align="center">
  <strong>Independent sportswear commerce and retail-operations portfolio demonstration.</strong>
</p>

<p align="center">
  <img alt="V0.3" src="https://img.shields.io/badge/release-V0.3-171717" />
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-16.5.1-black" />
  <img alt="React" src="https://img.shields.io/badge/React-19.3.1-149ECA" />
  <img alt="AI" src="https://img.shields.io/badge/AI-Gemini%20query%20understanding-777777" />
</p>

> **Disclaimer:** This is an independent, non-commercial portfolio project inspired by publicly observable sportswear retail workflows. It is not affiliated with, endorsed by, or an official system of PUMA SE. PUMA names and marks belong to their respective owners. All sample products, prices, customers, carts, stock and metrics are fictional.

## Product vision

PUMA Intelligence explores how a premium sportswear storefront can connect product discovery with the operational systems behind modern retail. The current release combines a responsive commerce storefront with a Java backend foundation, PostgreSQL persistence, guarded conversational tools and a human-confirmed cart workflow. All catalogue, customer and order data remain fictional.

**Current objective:** deliver a visually distinctive storefront with dimensional product artwork, a broader fictional assortment, category filters, keyword search, price sorting, product detail/size selection and a browser-persisted demo bag.

## Current storefront features

- Premium editorial storefront with responsive desktop, tablet and mobile layouts.
- Twelve fictional product concepts across Sportstyle, Running and Training.
- Free-to-use Pexels stock photography with photographer/source links and original local SVG fallbacks. Images are illustrative, not exact product shots or official PUMA merchandise.
- Dark studio hero composition with perspective, orbit details and subtle float motion.
- Product cards with perspective hover movement, product tags and quick-view interactions.
- Category filters, keyword search across product/category/colour/material, and price sorting.
- Product quick-view with size selection, Pexels photographer attribution and a clear stock-photo disclaimer.
- Single-image product photography gallery with local SVG fallbacks; no misleading 360° or 3D product-view claims.
- Browser-local demo bag plus an authenticated server cart for assistant actions approved by the user.
- Server-side demo order API with idempotency and PENDING_CONFIRMATION state; no payment, shipment or real retail order is created.
- Escape-key dismissal, focus-visible states, reduced-motion support and mobile-specific layouts.
- Explicit demo notices: synthetic users, catalogue and stock; payment and shipping are not processed.

## Research-informed assortment

The demo assortment is informed by publicly visible sportswear categories and product-family merchandising. It does not copy official product SKUs or use PUMA sales data.

Public references:
- [PUMA India bestsellers](https://in.puma.com/in/en/bestsellers)
- [PUMA US best sellers](https://us.puma.com/us/en/puma/best-sellers)
- [PUMA Annual Report 2025 — Product development and design](https://annual-report.puma.com/2025/en/combined-management-report/puma-group-essential-information/product-development-and-design/index.html)

A product appearing on a regional bestseller page is a merchandising signal, not audited sales data. This project does **not** claim actual PUMA sales ranking, unit sales, revenue, market share or access to private company data. All names and designs in the following catalogue are fictional concepts, not official PUMA SKUs.

| Demo product | Category | Sample price |
|---|---|---:|
| Speedform Racer | Sportstyle | ₹6,499 |
| Court Classic 82 | Sportstyle | ₹5,299 |
| Velocity Form 4 | Running | ₹8,999 |
| Track Lab Jacket | Training | ₹4,599 |
| Velocity Sculpt X | Running | ₹10,999 |
| Terra Trail 2 | Running | ₹9,499 |
| Courtline 88 | Sportstyle | ₹5,799 |
| Metro Suede LX | Sportstyle | ₹6,999 |
| Aero Knit Pro | Running | ₹8,299 |
| Studio Training Tee | Training | ₹1,899 |
| Motion Zip Hoodie | Training | ₹3,999 |
| Warm-Up Track Pant | Training | ₹3,299 |

## Technology

### Implemented stack
- **Frontend:** Next.js 16.5.1 App Router, React 19.3.1, TypeScript 5.9, responsive custom CSS.
- **Backend:** Java 21, Spring Boot 3.5, REST controllers, service layer, Bean Validation and Spring Security.
- **Database:** PostgreSQL 16, Flyway migrations, JPA/JDBC, full-text search and pgvector 768-dimensional vector storage.
- **Authentication:** BCrypt password hashing, short-lived JWTs, HttpOnly session cookies through Next.js server routes, CUSTOMER/ADMIN role enforcement.
- **AI:** Gemini function calling for product search, details and comparisons; deterministic catalogue fallback when AI is unavailable.
- **Streaming:** Server-Sent Events for assistant progress and final result events.
- **Human-in-the-loop:** pending, expiring, owner-scoped approvals; assistant cart additions and demo-order creation execute only after explicit approval.
- **RAG:** Gemini embeddings and pgvector cosine retrieval for authenticated knowledge queries; admin-only document ingestion.
- **Search:** PostgreSQL full-text search by default; optional self-hosted OpenSearch adapter and index rebuild endpoint.
- **Infrastructure:** Docker multi-stage images, Docker Compose profiles for PostgreSQL/Spring Boot/OpenSearch, GitHub Actions CI, Dependabot and health endpoints.
- **Testing:** Node catalogue unit tests, Spring MVC security/controller tests and PostgreSQL migration/cart integration tests.

### Deployment status and data boundary
The Spring Boot API and migrations are implemented, and Docker Compose can run the full local stack. Configure `COMMERCE_API_URL` to make Next.js use the Spring Boot catalogue and tool endpoints; otherwise it deliberately falls back to the in-memory catalogue. Neon, Render and Vercel still need account/project configuration before a hosted deployment can be claimed. OpenSearch is optional and intended for local Docker showcase use; PostgreSQL full-text search remains the fallback. All product, stock, account and order data are synthetic. The demo order endpoint records PENDING_CONFIRMATION only; no payment or shipment is created. Product imagery is illustrative Pexels stock photography, not exact representations of the fictional concepts.

## Architecture direction

The current runtime is a Next.js storefront with two server-side Route Handlers: a deterministic catalogue endpoint and an optional Gemini query-understanding endpoint. The product catalogue is still in-memory and the bag is browser-local. The target backend is a Java/Spring Boot modular monolith with PostgreSQL persistence. The backend target is a **Java/Spring Boot modular monolith**, not premature microservices:

```text
CURRENT
Browser -> Next.js storefront -> /api/catalog + /api/assistant -> in-memory catalogue

TARGET
Browser -> Next.js storefront -> Spring Boot modular monolith
                    ├── Identity
                    ├── Catalog
                    ├── Inventory
                    ├── Cart
                    ├── Orders
                    └── Analytics
                          └── PostgreSQL
```

Engineering principles for the backend:
1. Controllers handle HTTP translation; business rules live in application/domain services.
2. API DTOs are separate from persistence entities.
3. Modules own their persistence and communicate through explicit interfaces.
4. Money uses decimal types, not floating point.
5. Inventory mutations are transactional and concurrency-safe.
6. Order creation is idempotent.
7. Authorization and resource ownership are validated server-side.
8. Flyway owns schema evolution; Hibernate validates the schema.

See [system design](docs/architecture/system-design.md) and the [architecture decision records](docs/adr/).

## AI shopping assistant

The floating assistant uses Gemini function calling for allow-listed `search_products`, `get_product_details`, `compare_products` and (when signed in and populated) `search_knowledge` tools. Tool arguments are validated server-side, product facts come from the synthetic catalogue, and tool executions are audit logged. The assistant route emits SSE status/result events. AI-proposed cart and demo-order mutations require an authenticated user and an explicit approval decision; no model can silently place an order. If Gemini or the Spring Boot API is unavailable, the product finder falls back to deterministic local search. RAG uses Gemini embeddings and pgvector cosine similarity; an admin must ingest knowledge documents first. Configure `GEMINI_API_KEY`, `COMMERCE_API_URL` and optional `GEMINI_MODEL` as server-side environment variables.

## Local development

Prerequisite: Node.js 22 or newer.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The health endpoint is available at `/api/health`.

Run the production container locally with Docker:

```bash
docker compose up --build
```

The app is available at [http://localhost:3000](http://localhost:3000).

Quality checks:

```bash
npm run lint
npm run build
```

Set `GEMINI_API_KEY` only if your Google AI Studio project is eligible for free-tier inference; without it, the assistant uses deterministic catalogue search. See [the assistant feature notes](docs/features/ai-shopping-assistant.md), [free-tier deployment architecture](docs/architecture/free-tier-deployment.md) and [DEPLOYMENT.md](DEPLOYMENT.md).

## Roadmap

1. **Implemented — Storefront and photography:** responsive React/TypeScript storefront, Pexels photo attribution, local fallbacks and product discovery.
2. **Implemented — Java backend:** Spring Boot REST API, catalogue, JWT auth, BCrypt, CUSTOMER/ADMIN RBAC and health endpoints.
3. **Implemented — PostgreSQL:** Flyway schema and seed migrations, product variants, inventory, carts, orders, approvals and audit tables.
4. **Implemented — Conversational tools:** Gemini function calling for product search/details/comparison, optional Spring Boot execution and deterministic fallback.
5. **Implemented — Streaming and HITL:** SSE assistant status/result events, HttpOnly session cookie, pending approval lifecycle and explicit cart/order approval.
6. **Implemented — Search and RAG:** PostgreSQL full-text search, pgvector schema, Gemini embedding service and admin ingestion; optional OpenSearch adapter.
7. **Implemented — Delivery and quality:** Docker/Compose, GitHub Actions, Java and Node tests, database integration checks, Dependabot.
8. **Next — Hardening:** rate limiting, request tracing, structured logs, Playwright browser tests, load tests and stronger observability.
9. **Next — Deployment:** configure Neon, Render and Vercel free-tier projects, secrets and CORS; verify hosted end-to-end flows.
10. **Future:** evaluate streaming token UX, richer product recommendation evaluation and OpenSearch only if measured relevance/scale justifies it.

## PUMA role alignment

See [the PUMA Full Stack Software Engineer role-alignment assessment](docs/portfolio/puma-role-alignment.md) for a requirement-by-requirement status, honest interview narrative and prioritized implementation roadmap.

## Resume positioning

**PUMA Intelligence — Independent Sportswear Commerce & Retail Operations Demo**  
Built an independent sportswear commerce prototype with a responsive Next.js/React/TypeScript storefront, searchable catalogue REST API, optional Gemini-powered natural-language query understanding, Pexels stock-photo attribution, browser-persisted demo bag, health endpoint, Docker production image and GitHub Actions quality checks. Java/Spring Boot and PostgreSQL remain planned follow-on services.

Describe this as an **independent portfolio demonstration inspired by public sportswear retail workflows**. Do not represent it as official PUMA work, employment, a PUMA client engagement or a production system used by PUMA.

## Product imagery and licensing

The storefront uses stock photographs hosted by Pexels, with photographer and source-page references stored in `lib/product-media.ts`. Pexels states that its photos can be used free of charge on websites and commercial projects under the Pexels License. The photos are illustrative and do not depict official PUMA product listings or imply endorsement. Check the Pexels License and each source page before reuse; do not sell unmodified photos or use identifiable people/brands in a way that implies endorsement. Original SVG artwork remains as a local fallback.

## License

MIT for original code and artwork in this repository unless noted otherwise. Third-party trademarks and any third-party assets remain subject to their owners' rights.
