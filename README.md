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

PUMA Intelligence explores how a premium sportswear storefront can connect product discovery with the operational systems behind modern retail. The current release focuses on a polished, responsive product-discovery experience and a deterministic, understandable feature set before introducing more advanced intelligence.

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
- Demo bag with quantity adjustment, line removal, clear-bag action and browser localStorage persistence.
- Simulated checkout review and local order confirmation; no payment, shipping or real order is created.
- Escape-key dismissal, focus-visible states, reduced-motion support and mobile-specific layouts.
- Explicit demo notices: no real checkout, payment, account, customer or inventory processing.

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

### Current application stack
- Next.js 16.5.1 App Router
- React 19.3.1
- TypeScript 5.9
- Custom responsive CSS design system and CSS 3D transforms
- Pexels stock photography with original local SVG fallbacks
- Browser localStorage for the demo bag

### Planned backend and platform
- Java 21 and Spring Boot REST API
- PostgreSQL with Flyway migrations
- Spring Security and server-side authorization
- JUnit 5, Mockito, Testcontainers and Playwright
- GitHub Actions for CI
- Vercel for the frontend; a separate suitable host for the API and database

The catalogue API is implemented but remains in-memory; PostgreSQL and the Java/Spring Boot API are not yet part of the runtime. The bag is browser-local and is not production commerce persistence. Checkout creates a local-only demo confirmation and does not process payment, reserve inventory or create a shipment. Product imagery is illustrative stock photography, not an exact representation of the fictional product concepts.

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

The floating assistant supports Gemini-powered query understanding through a server-side API route. Gemini extracts constrained catalogue filters; the server validates them and retrieves products from the synthetic catalogue. If Gemini is unavailable or not configured, the UI falls back to deterministic search. This does not yet include agentic tool calling, conversation memory, streaming, embeddings, vector search or RAG. Configure `GEMINI_API_KEY` and optionally `GEMINI_MODEL` as server-side environment variables; see [the assistant feature notes](docs/features/ai-shopping-assistant.md).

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

1. **Implemented — Storefront:** responsive Next.js/React/TypeScript storefront, filtering, search, sorting, quick-view and local demo bag.
2. **Implemented — Photography:** free-to-use Pexels stock photos, photographer/source links, honest stock-photo labeling and local SVG fallbacks.
3. **Implemented — Catalogue API:** validated `GET /api/catalog` endpoint backed by a synthetic in-memory catalogue.
4. **Implemented — AI query understanding:** optional Gemini integration with structured filters and deterministic fallback.
5. **Implemented — Delivery foundation:** GitHub Actions tests/type-check/Docker build, production Dockerfile, Compose workflow, health endpoint and baseline security headers.
6. **Next — Java backend:** Java 21 + Spring Boot modular monolith with REST APIs, validation, domain services and OpenAPI.
7. **Next — Persistence:** Neon PostgreSQL Free, Flyway migrations, repository layer and integration tests.
8. **Next — Commerce:** persistent cart, inventory, idempotent orders and admin operations.
9. **Next — Conversational commerce:** AI SDK, catalogue tool calling, human confirmation, SSE streaming and audit-friendly tool execution.
10. **Next — Search and RAG:** PostgreSQL full-text search first, then pgvector-based retrieval if it adds measurable value; OpenSearch only if justified.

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
