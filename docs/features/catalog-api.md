# Feature 1 — Searchable product catalogue API

Branch: `feature/ai-shopping-assistant-catalog-tools`

## Endpoint

`GET /api/catalog`

Supported query parameters:

- `q`: case-insensitive text search across name, family, category, colour, description, material and tags.
- `category`: `All`, `Sportstyle`, `Running` or `Training`.
- `maxPrice`: maximum price in INR (integer).
- `size`: exact available demo size.
- `sort`: `featured`, `price-asc` or `price-desc`.

Example:

```http
GET /api/catalog?q=running&maxPrice=9500&size=9&sort=price-asc
```

The response contains a `data` array and `meta` object. The endpoint returns at most 12 catalogue entries and never claims to read live inventory.

## Scope and limitations

- The catalogue is fictional demo data aligned to the current storefront.
- Prices are INR integer values; no floating-point money calculations are used.
- This is the first deterministic assistant tool, not an LLM integration.
- PostgreSQL, embeddings, RAG and Spring Boot are separate later increments.
