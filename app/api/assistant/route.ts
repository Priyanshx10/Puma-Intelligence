import { NextRequest, NextResponse } from "next/server";
import { searchCatalog } from "@/lib/catalog";

export const runtime = "nodejs";

const categories = ["All", "Sportstyle", "Running", "Training"] as const;
type Filters = { query: string; category: string; maxPrice: number | null; size: string };

function normalizeFilters(value: unknown): Filters {
  if (!value || typeof value !== "object") throw new Error("Invalid filters");
  const input = value as Record<string, unknown>;
  const query = typeof input.query === "string" ? input.query.trim().slice(0, 120) : "";
  const category = typeof input.category === "string" && categories.includes(input.category as typeof categories[number])
    ? input.category : "All";
  const maxPrice = typeof input.maxPrice === "number" && Number.isSafeInteger(input.maxPrice)
    && input.maxPrice >= 0 && input.maxPrice <= 1_000_000 ? input.maxPrice : null;
  const size = typeof input.size === "string" && /^(6|7|8|9|10|11|12|S|M|L|XL|XXL)$/i.test(input.size)
    ? input.size.toUpperCase() : "";
  return { query, category, maxPrice, size };
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 }); }

  if (!body || typeof body !== "object" || typeof (body as Record<string, unknown>).prompt !== "string") {
    return NextResponse.json({ error: "A prompt string is required." }, { status: 400 });
  }
  const prompt = ((body as Record<string, unknown>).prompt as string).trim();
  if (!prompt || prompt.length > 160) {
    return NextResponse.json({ error: "Prompt must contain 1–160 characters." }, { status: 400 });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return NextResponse.json({ error: "AI is not configured. Use catalogue search fallback." }, { status: 503 });

  const model = process.env.GEMINI_MODEL || "gemini-3.8-flash";
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  try {
    const upstream = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(15_000),
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: [
          "You interpret shopping queries for an independent sportswear demo catalogue.",
          "Extract only filters explicitly implied by the user. Never invent products, prices, availability, or claims.",
          "Categories: Sportstyle, Running, Training. Sizes: shoe sizes 6–12 or apparel sizes S, M, L, XL, XXL.",
          "Return a short friendly reply saying you are searching the fictional demo catalogue; do not claim you already found products.",
          "Use All for no category, null for no budget, and empty string for no size.",
          "The query field contains useful product, color, or material keywords only.",
        ].join(" ")] }] },
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.1,
          maxOutputTokens: 256,
          responseMimeType: "application/json",
          responseSchema: {
            type: "OBJECT",
            properties: {
              reply: { type: "STRING" },
              filters: {
                type: "OBJECT",
                properties: {
                  query: { type: "STRING" },
                  category: { type: "STRING", enum: ["All", "Sportstyle", "Running", "Training"] },
                  maxPrice: { type: "INTEGER", nullable: true },
                  size: { type: "STRING" },
                },
                required: ["query", "category", "maxPrice", "size"],
              },
            },
            required: ["reply", "filters"],
          },
        },
      }),
    });
    if (!upstream.ok) return NextResponse.json({ error: "The AI provider could not process this request." }, { status: 502 });

    const payload = await upstream.json() as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> };
    const output = payload.candidates?.[0]?.content?.parts?.map((part) => part.text ?? "").join("").trim();
    if (!output) throw new Error("Empty model response");
    const parsed = JSON.parse(output) as { reply?: unknown; filters?: unknown };
    const filters = normalizeFilters(parsed.filters);
    const reply = typeof parsed.reply === "string" && parsed.reply.trim()
      ? parsed.reply.trim().slice(0, 240) : "I'll look for matching pieces in the demo catalogue.";

    const matches = searchCatalog({
      query: filters.query,
      category: filters.category,
      maxPrice: filters.maxPrice ?? undefined,
      size: filters.size,
      sort: "price-asc",
    });
    const data = matches.slice(0, 12);
    return NextResponse.json({
      mode: "ai", reply, data,
      meta: { total: matches.length, returned: data.length, currency: "INR", source: "synthetic-demo-catalog", hasMore: matches.length > data.length, filters },
    }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "AI request failed. Use catalogue search fallback." }, { status: 502 });
  }
}
