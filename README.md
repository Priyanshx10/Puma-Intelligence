# PUMA Intelligence

<p align="center">
  <strong>Independent sportswear commerce and retail-operations portfolio demonstration.</strong>
</p>

<p align="center">
  <img alt="V0.2" src="https://img.shields.io/badge/release-V0.2-171717" />
  <img alt="Next.js" src="https://img.shields.io/badge/Next.js-16.5.1-black" />
  <img alt="React" src="https://img.shields.io/badge/React-19.3.1-149ECA" />
  <img alt="AI" src="https://img.shields.io/badge/AI-Gemini%20query%20understanding-777777" />
</p>

> **Disclaimer:** This is an independent, non-commercial portfolio project inspired by publicly observable sportswear retail workflows. It is not affiliated with, endorsed by, or an official system of PUMA SE. PUMA names and marks belong to their respective owners. All sample products, prices, customers, carts, stock and metrics are fictional.

## Product vision

PUMA Intelligence explores how a premium sportswear storefront can connect product discovery with the operational systems behind modern retail. The current release focuses on a polished, responsive product-discovery experience and a deterministic, understandable feature set before introducing more advanced intelligence.

**V0.2 objective:** deliver a visually distinctive storefront with dimensional product artwork, a broader fictional assortment, category filters, keyword search, price sorting, product detail/size selection and a browser-persisted demo bag.

## V0.2 features

- Premium editorial storefront with responsive desktop, tablet and mobile layouts.
- Twelve fictional product concepts across Sportstyle, Running and Training.
- Genuine PUMA product photography used as visual references for the fictional demo concepts, with source links in each product detail and original local SVG fallbacks if a remote image is unavailable.
- Dark studio hero composition with perspective, orbit details and subtle float motion.
- Product cards with perspective hover movement, product tags and quick-view interactions.
- Category filters, keyword search across product/category/colour/material, and price sorting.
- Product quick-view with size selection, source attribution and multi-angle product photography.
- Drag-to-step 360° photo viewer with manual angle thumbnails, previous/next controls and auto-spin (a photo sequence, not a 3D mesh).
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

### Current V0.2 frontend
- Next.js 16.5.1 App Router
- React 19.3.1
- TypeScript 5.9
- Custom responsive CSS design system and CSS 3D transforms
- PUMA-hosted product-reference photography with original local SVG fallbacks
- Browser localStorage for the demo bag

### Planned backend and platform
- Java 21 and Spring Boot REST API
- PostgreSQL with Flyway migrations
- Spring Security and server-side authorization
- JUnit 5, Mockito, Testcontainers and Playwright
- GitHub Actions for CI
- Vercel for the frontend; a separate suitable host for the API and database

The API and database are **not part of the current V0.2 runtime**. The current bag is browser-local and is not production commerce persistence. Checkout creates a local-only demo confirmation and does not process payment, reserve inventory or create a shipment. The 360° viewer steps through discrete product photographs; it is not a photogrammetry or WebGL 3D model.

## Architecture direction

V0.2 is a client-side storefront. The backend target is a **modular monolith**, not a set of premature microservices:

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

## AI shopping assistant

The floating shopping assistant supports Gemini-powered natural-language query understanding through a server-side API route. Gemini extracts a constrained set of catalogue filters; the server validates them and retrieves product matches from the synthetic catalogue. If Gemini is not configured or unavailable, the UI explicitly falls back to deterministic catalogue search. This increment does not include autonomous tool calling, conversation memory, embeddings, vector search or RAG. Configure `GEMINI_API_KEY` and optionally `GEMINI_MODEL` as server-side environment variables; see [the assistant feature notes](docs/features/ai-shopping-assistant.md).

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

Set `GEMINI_API_KEY` to enable AI query understanding; without it, the assistant uses deterministic catalogue search. See [the assistant feature notes](docs/features/ai-shopping-assistant.md) and [DEPLOYMENT.md](DEPLOYMENT.md) for Vercel setup and post-deployment smoke checks.

## Roadmap

1. **V0.1 — Product discovery:** initial storefront, filtering, search, quick-view and demo bag.
2. **V0.2 — Visual expansion:** 12-product catalogue, original dimensional artwork, responsive studio layout and interaction polish.
3. **V0.3 — Catalog API:** product/category/variant endpoints and persistence.
4. **V0.4 — Inventory:** stock visibility, safe updates and store availability.
5. **V0.5 — Commerce:** server-backed cart, simulated checkout, orders and order history.
6. **V0.6 — Operations:** admin workflows and summary analytics.
7. **V0.7 — Hardening:** auth/RBAC, validation, automated tests, accessibility and observability.
8. **Post-core:** embeddings, vector search and RAG after core commerce and quality checks.

## Resume positioning

**PUMA Intelligence — Independent Sportswear Commerce & Retail Operations Demo**  
Built a premium, responsive commerce prototype with a 12-item fictional catalogue, genuine PUMA product-reference photography with source links, CSS perspective interactions, category filtering, search, sorting, variant selection and a browser-persisted demo bag. Built with Next.js, React, TypeScript and custom CSS; Java/Spring Boot/PostgreSQL are planned follow-on services, not yet implemented.

Describe this as an **independent portfolio demonstration inspired by public sportswear retail workflows**. Do not represent it as official PUMA work, employment, a PUMA client engagement or a production system used by PUMA.

## Product imagery and licensing

The storefront loads genuine product-reference photographs from publicly accessible PUMA image CDN URLs and links each item to its source product page. The photos are not owned by this repository and remain subject to PUMA and the respective rights holders’ terms. Public accessibility does not grant reuse rights: obtain written permission or replace these references with properly licensed imagery before commercial use or redistribution. The original SVG assets remain in the repository as local fallbacks.

## License

MIT for original code and artwork in this repository unless noted otherwise. Third-party trademarks and any third-party assets remain subject to their owners' rights.
