# Free-tier showcase architecture

## Design objective

Keep the project deployable for a personal portfolio at a target recurring infrastructure cost of $0. This is appropriate for interview demos and low traffic, not for a real retail workload or an uptime commitment. Every provider has quotas, eligibility rules and terms that can change.

## Recommended topology

```text
Browser
  |
  v
Vercel Hobby — Next.js storefront + lightweight Route Handlers
  |                         |
  |                         +--> Gemini API (optional; only if free tier is eligible)
  |
  +--> Render Free — Java 21 / Spring Boot API (next backend milestone)
             |
             v
        Neon Free — PostgreSQL
```

Use the current Next.js catalogue API until the Spring Boot service is implemented. When Spring Boot is ready, move business rules and persistence to that service and keep Next.js focused on presentation and BFF responsibilities.

## Provider choices and caveats

### Frontend: Vercel Hobby

- Listed price: $0.
- Includes 100 GB fast data transfer, 1 million CDN requests and 1 million function invocations per month in the current plan documentation.
- Exceeding limits can pause some features until usage resets.
- Suitable for a personal portfolio showcase; confirm the current plan terms for your account before deployment.

Official documentation: https://vercel.com/docs/plans/hobby

### Database: Neon Free

- Listed price: $0/month.
- 100 CU-hours per project/month.
- 1 GB Postgres storage per project.
- 5 GB public network transfer per project/month.
- Compute scales to zero after 5 minutes of inactivity, so the first query after idle can be slower.
- This is enough for a small synthetic product catalogue, demo cart and interview traffic, not production-scale retail.

Official documentation: https://neon.com/docs/introduction/plans

### Java API: Render Free

- Free web services are available for hobby projects and testing.
- A service spins down after 15 minutes without inbound traffic and takes about one minute to start again on the next request.
- The free service has an ephemeral filesystem; never store database files, uploaded product photos or important state on its local disk.
- The workspace receives 750 free instance hours per calendar month. Free instances have limitations and Render explicitly says not to use them for production applications.
- Use Neon as the persistent database, not Render's free Postgres for this portfolio architecture.

Official documentation: https://render.com/docs/free

### AI: Gemini API free tier is optional

- Do not make the project dependent on a paid LLM.
- Free-tier eligibility, model availability and quotas depend on Google's current account/project policy and may vary.
- Leave `GEMINI_API_KEY` unset to use the deterministic catalogue-search fallback.
- Never commit API keys or expose them through a `NEXT_PUBLIC_` variable.

Official documentation: https://ai.google.dev/gemini-api/docs/get-started

### Images: Pexels License

- Pexels says its photos can be used for free on websites and commercial projects.
- Do not imply that a person, brand or photographer endorses this independent demo.
- Each image source and photographer is referenced in `lib/product-media.ts`.
- Photos are illustrative stock references, not official PUMA products.

License: https://www.pexels.com/license/

### CI and containers

- GitHub Actions runs tests, TypeScript validation and a production Docker build.
- Docker Engine and Compose are free local development tools.
- The Docker image uses Next.js standalone output and a non-root runtime user.
- Keep CI simple; do not add paid observability, hosted search, managed Redis or a paid vector database for this portfolio.

## Cost guardrails

1. Do not attach a paid billing plan just to make the demo work.
2. Keep Gemini optional; use the rule-based fallback when free inference is unavailable.
3. Keep product photos on Pexels-hosted image URLs; do not add a paid image CDN or image-generation API.
4. Use Neon Free for the future Postgres service and monitor storage/egress.
5. Use Render Free only for an interview demo; cold starts and monthly limits are expected.
6. Avoid AWS managed services, hosted OpenSearch, paid Redis, paid vector databases and paid analytics until there is a real need and budget.
7. Re-check plan limits before each deployment; provider pricing and free allowances change.

## What is not free or not guaranteed

- A custom domain name is normally a separate purchase.
- Gemini API free-tier access is not guaranteed for every Google project/account.
- Provider free tiers do not provide production SLAs, guaranteed capacity or unlimited usage.
- If traffic or data grows beyond the included quotas, pause the service or deliberately choose a paid plan; never assume overages are free.
