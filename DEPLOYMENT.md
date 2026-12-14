# Deployment

## V0 frontend
The frontend is a Next.js application at the repository root and is intended for Vercel.

1. Import `Priyanshx10/Puma-Intelligence` into Vercel.
2. Framework preset: Next.js.
3. Root directory: repository root.
4. Install command: `npm install`.
5. Build command: `npm run build`.
6. No environment variables are required for the static/client-only demo. `NEXT_PUBLIC_API_BASE_URL` is reserved for the future API integration.

## Post-deploy checks
- Landing page renders on desktop and mobile.
- Category filters and search work.
- Product quick-view opens and size selection works.
- Add-to-bag, quantity controls and local persistence work.
- Refresh preserves the demo bag.
- No production payment, real personal data or real inventory is used.

## Scope note
The V0 API and database are not yet implemented. Deploying the frontend does not mean the future Java/Spring Boot/PostgreSQL services are live.
