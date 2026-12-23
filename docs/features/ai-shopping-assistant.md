# Feature 3 — AI-powered shopping query understanding

## Runtime flow

1. The browser posts a natural-language prompt to `POST /api/assistant`.
2. The server sends the prompt to Gemini using a server-only API key and a constrained JSON response schema.
3. The server validates and normalizes the model's filters.
4. The existing catalogue search function retrieves matching demo products.
5. The browser displays the short AI response and catalogue-backed results.

## Configuration

Set these server-side environment variables locally and in the hosting environment:

- `GEMINI_API_KEY` — required to enable Gemini. Keep it private; never use a `NEXT_PUBLIC_` prefix.
- `GEMINI_MODEL` — optional model ID. Defaults to `gemini-3.8-flash`; select a model enabled for your Google AI API key.

If no key is configured or the provider is unavailable, the UI falls back to deterministic `GET /api/catalog` search and labels the fallback explicitly.

## API contract

`POST /api/assistant`

```json
{ "prompt": "Find black running shoes in size 9 under ₹9,000" }
```

Success returns `mode`, `reply`, `data`, and `meta`. Product data always comes from the synthetic local catalogue; the model does not invent product cards or inventory.

## Scope and safety

- This increment adds query interpretation, not autonomous tool calling.
- Gemini output is treated as untrusted input and validated before use.
- The model cannot choose arbitrary URLs, access user data, or mutate catalogue data.
- Product names, prices, sizes and availability shown in results come from the deterministic demo catalogue.
- Provider requests have a 15-second timeout. Errors do not expose provider response bodies or credentials.
- No conversation history is sent to Gemini in this version.
