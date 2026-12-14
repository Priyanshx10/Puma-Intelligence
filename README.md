# PUMA Intelligence

<p align="center">
  <strong>Independent sportswear commerce and retail-operations portfolio demonstration.</strong>
</p>

<p align="center">
  <img alt="V0" src="https://img.shields.io/badge/release-V0.1-171717" />
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-16.5.1-black" />
  <img alt="React" src="https://img.shields.io/badge/React-19.3.1-149ECA" />
  <img alt="AI / RAG" src="https://img.shields.io/badge/AI%20%2F%20RAG-deferred-777777" />
</p>

> **Disclaimer:** This is an independent, non-commercial portfolio project inspired by publicly observable sportswear retail workflows. It is not affiliated with, endorsed by, or an official system of PUMA SE. PUMA names and marks belong to their respective owners. All sample products, prices, customers, carts, stock and metrics are fictional.

## Product vision

PUMA Intelligence explores how a premium sportswear storefront can connect product discovery with the operational systems behind modern retail. The first release focuses on a usable, responsive shopping experience and a deterministic, understandable feature set before introducing more advanced intelligence.

**V0 objective:** deliver a polished product-discovery storefront with category filters, keyword search, price sorting, product detail/size selection and a browser-persisted demo bag.

## V0.1 features

- Editorial storefront with responsive desktop and mobile layouts.
- Four original, fictional sample products with original generated vector artwork.
- Category filters for Sportstyle, Running and Training.
- Client-side text search across product, category, family and colour fields.
- Price sorting.
- Product quick-view with size selection.
- Shopping bag with quantity adjustment, clear-bag action and local browser persistence.
- Explicit demo notices: no real checkout, payment, account, customer or inventory processing.

## Research-informed assortment

The demo assortment is inspired by publicly visible product families such as Speedcat, Suede, Palermo and NITRO, and PUMA's published focus areas across Sportstyle, Running, Training and Football.

Official public references:
- [PUMA India bestsellers](https://in.puma.com/in/en/bestsellers)
- [PUMA US best sellers](https://us.puma.com/us/en/puma/best-sellers)
- [PUMA Annual Report 2025 — Product development and design](https://annual-report.puma.com/2025/en/combined-management-report/puma-group-essential-information/product-development-and-design/index.html)

A product appearing on a regional bestseller page is a merchandising signal, not audited sales data. This project does **not** claim actual PUMA sales ranking, unit sales, revenue, market share or access to private company data. The sample products below are fictional design concepts, not official PUMA SKUs.

| Demo product | Inspiration category | Sample price |
|---|---|---:|
| Speedform Racer | Motorsport / Sportstyle | ₹6,499 |
| Court Classic 82 | Terrace / Heritage | ₹5,299 |
| Velocity Form 4 | Running / Daily trainer | ₹8,999 |
| Track Lab Jacket | Training / Layering | ₹4,599 |

## Technology

### Current V0 frontend
- Next.js 16.5.1 App Router
- React 19.3.1
- TypeScript 5.9
- Custom responsive CSS design system
- Browser localStorage for the demonstration bag
- Original SVG product artwork

### Planned backend and platform
- Java 21 and Spring Boot REST API
- PostgreSQL with Flyway migrations
- Spring Security and server-side authorization
- JUnit 5, Mockito, Testcontainers and Playwright
- GitHub Actions for CI
- Vercel for the frontend; a separate suitable host for the API and database

The API and database are **not part of the current V0.1 runtime**. The current bag is browser-local and is not production commerce persistence.

## Architecture direction

V0.1 is a client-side storefront. The backend target is a **modular monolith**, not a set of premature microservices:

```text
Browser
  └── Next.js storefront
        └── REST API (planned)
              └── Spring Boot modular monolith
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

## AI and RAG are deferred

No LLM, embeddings, vector database, retrieval pipeline, RAG or autonomous agent is included in V0. Revisit those only after the storefront, API, database, deployment and core tests are stable.

## Local development

Prerequisite: Node.js 22 or newer.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Quality checks:

```bash
npm run lint
npm run build
```

No environment variables are required for the current client-only demo. See [DEPLOYMENT.md](DEPLOYMENT.md) for Vercel setup and post-deployment smoke checks.

## Roadmap

1. **V0.1 — Product discovery:** storefront, sample catalogue, filtering, search, quick-view and demo bag.
2. **V0.2 — Catalog API:** product/category/variant endpoints and persistence.
3. **V0.3 — Inventory:** stock visibility, safe updates and store availability.
4. **V0.4 — Commerce:** server-backed cart, simulated checkout, orders and order history.
5. **V0.5 — Operations:** admin workflows and summary analytics.
6. **V0.6 — Hardening:** auth/RBAC, validation, automated tests, accessibility and observability.
7. **V0 deploy:** production frontend and smoke-test checklist.
8. **Post-V0:** separately scoped AI assistant and RAG capabilities.

## Resume positioning

**PUMA Intelligence — Independent Sportswear Commerce & Retail Operations Demo**  
Designed a premium, responsive full-stack commerce prototype with searchable product discovery, category filtering, variant selection and a persistent demo bag; documented a modular-monolith backend direction for catalog, inventory and orders. Built with Next.js, React, TypeScript and custom CSS, with Java/Spring Boot/PostgreSQL planned as the next implementation milestone.

Describe this as an **independent portfolio demonstration inspired by public sportswear retail workflows**. Do not represent it as official PUMA work, employment, a PUMA client engagement or a production system used by PUMA.

## Product imagery and licensing

The current product illustrations are original generated vector artwork and are not official PUMA product photographs. Do not scrape, mirror or commit proprietary retail photography without permission. Future photography must be original, appropriately licensed or explicitly permitted for the intended display and redistribution.

## License

MIT for original code and artwork in this repository unless noted otherwise. Third-party trademarks and any third-party assets remain subject to their owners' rights.
