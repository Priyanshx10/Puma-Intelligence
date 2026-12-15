# Deployment

## Current frontend release

The current V0.2 frontend is a Next.js App Router application at the repository root. It requires Node.js 22 and no environment variables for the client-only demo.

## Vercel project configuration

1. Import `Priyanshx10/Puma-Intelligence` into the intended Vercel team.
2. Framework preset: **Next.js**.
3. Root directory: repository root (`./`).
4. Install command: `npm install`.
5. Build command: `npm run build`.
6. Node.js version: **22.x**.
7. Environment variables: none required for the current client-only demo. `NEXT_PUBLIC_API_BASE_URL` is reserved for future API integration.

## CI checks

GitHub Actions runs:
- `npm install`
- `npm run lint` (TypeScript type check)
- `npm run build` (Next.js production build)

A successful GitHub Actions run confirms the source build, but is not itself proof that a Vercel production deployment has completed.

## Post-deploy smoke checks

- Landing page renders on desktop, tablet and mobile.
- Hero image and all twelve remote PUMA product-reference photos load (local SVG fallbacks are available if the image CDN is unavailable).
- Category filters, search and sorting work.
- Product quick-view opens, size selection and multi-angle thumbnails work.
- 360° photo viewer supports drag rotation, manual stepping and auto-spin.
- Add-to-bag, quantity controls, remove-item and local persistence work.
- Demo checkout review and order confirmation complete without payment or shipment.
- Refresh preserves the demo bag.
- Escape dismisses the product and bag overlays.
- No production payment, real personal data or real inventory is used.

## Scope note

The V0.2 API and database are not implemented. Deploying the frontend does not mean the future Java/Spring Boot/PostgreSQL services are live. The demo bag is browser-local and checkout is a placeholder.
