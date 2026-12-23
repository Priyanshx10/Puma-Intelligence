import { NextRequest, NextResponse } from "next/server";
import { catalogProducts, searchCatalog } from "@/lib/catalog";

export const runtime = "nodejs";

const functions = [
  { name: "search_products", description: "Search the fictional sportswear catalogue. Use when the user asks to find or recommend products.", parameters: { type: "OBJECT", properties: { query: { type: "STRING" }, category: { type: "STRING", enum: ["All", "Sportstyle", "Running", "Training"] }, maxPrice: { type: "INTEGER", nullable: true }, size: { type: "STRING" } }, required: ["query", "category", "maxPrice", "size"] } },
  { name: "get_product_details", description: "Retrieve details for one catalogue product by slug.", parameters: { type: "OBJECT", properties: { slug: { type: "STRING" } }, required: ["slug"] } },
  { name: "compare_products", description: "Compare two to four catalogue products by slug.", parameters: { type: "OBJECT", properties: { slugs: { type: "ARRAY", items: { type: "STRING" } } }, required: ["slugs"] } },
  { name: "search_knowledge", description: "Retrieve relevant sizing, product-care or store-policy knowledge from the knowledge base.", parameters: { type: "OBJECT", properties: { query: { type: "STRING" } }, required: ["query"] } },
];

type Product = (typeof catalogProducts)[number];
type ToolResult = { products: Product[]; summary: string };

function normalizeCategory(value: unknown) {
  const allowed = ["All", "Sportstyle", "Running", "Training"];
  return typeof value === "string" && allowed.includes(value) ? value : "All";
}

async function callCommerceBackend(name: string, args: Record<string, unknown>, sessionToken?: string): Promise<ToolResult | null> {
  const baseUrl = process.env.COMMERCE_API_URL;
  if (!baseUrl) return null;
  try {
    if (name === "search_knowledge") {
      if (!sessionToken) return null;
      const response = await fetch(new URL("/api/v1/knowledge/search", baseUrl), {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + sessionToken },
        body: JSON.stringify({ query: typeof args.query === "string" ? args.query.slice(0, 500) : "", topK: 4 }),
        signal: AbortSignal.timeout(6000),
      });
      if (!response.ok) return null;
      const knowledge = await response.json();
      return { products: [], summary: JSON.stringify(knowledge) };
    }

    let backendArgs = args;
    if (name === "get_product_details" && typeof args.slug === "string") {
      const local = catalogProducts.find(p => p.id === args.slug || p.name.toLowerCase().replaceAll(" ", "-") === args.slug);
      backendArgs = { slug: local ? local.name.toLowerCase().replaceAll(" ", "-") : args.slug };
    }
    if (name === "compare_products" && Array.isArray(args.slugs)) {
      backendArgs = { slugs: args.slugs.map(value => {
        const local = typeof value === "string" ? catalogProducts.find(p => p.id === value) : undefined;
        return local ? local.name.toLowerCase().replaceAll(" ", "-") : value;
      }) };
    }
    const response = await fetch(new URL("/api/v1/assistant/tools/execute", baseUrl), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, arguments: backendArgs }),
      signal: AbortSignal.timeout(4000),
    });
    if (!response.ok) return null;
    const result = await response.json() as { products?: Array<{ name?: string }>; product?: { name?: string } };
    const records = result.products ?? (result.product ? [result.product] : []);
    const products = records.flatMap(item => {
      const local = catalogProducts.find(product => product.name === item.name);
      return local ? [local] : [];
    });
    return { products, summary: JSON.stringify(result) };
  } catch {
    return null;
  }
}

async function executeTool(name: string, args: Record<string, unknown>, sessionToken?: string): Promise<ToolResult> {
  const backendResult = await callCommerceBackend(name, args, sessionToken);
  if (backendResult) return backendResult;

  if (name === "search_products") {
    const query = typeof args.query === "string" ? args.query.slice(0, 100) : "";
    const category = normalizeCategory(args.category);
    const maxPrice = typeof args.maxPrice === "number" && Number.isSafeInteger(args.maxPrice) && args.maxPrice >= 0 && args.maxPrice <= 1_000_000 ? args.maxPrice : undefined;
    const size = typeof args.size === "string" && /^(6|7|8|9|10|11|12|S|M|L|XL|XXL)?$/i.test(args.size) ? args.size : "";
    const products = searchCatalog({ query, category, maxPrice, size, sort: "price-asc" }).slice(0, 10);
    return { products, summary: JSON.stringify(products.map(p => ({ id: p.id, name: p.name, category: p.category, price: p.price, color: p.color, sizes: p.sizes }))) };
  }
  if (name === "get_product_details") {
    const slug = typeof args.slug === "string" ? args.slug.slice(0, 100) : "";
    const product = catalogProducts.find(p => p.id === slug || p.name.toLowerCase().replaceAll(" ", "-") === slug);
    const products = product ? [product] : [];
    return { products, summary: JSON.stringify(products.map(p => ({ id: p.id, name: p.name, description: p.description, price: p.price, sizes: p.sizes }))) };
  }
  if (name === "compare_products") {
    const slugs = Array.isArray(args.slugs) && args.slugs.length >= 2 && args.slugs.length <= 4 && args.slugs.every(v => typeof v === "string") ? args.slugs as string[] : [];
    const products = catalogProducts.filter(p => slugs.includes(p.id) || slugs.includes(p.name.toLowerCase().replaceAll(" ", "-")));
    return { products, summary: JSON.stringify(products.map(p => ({ id: p.id, name: p.name, category: p.category, price: p.price, material: p.material }))) };
  }
  if (name === "search_knowledge") {
    return { products: [], summary: "No authenticated knowledge retrieval service is configured. Do not invent product-care or policy facts." };
  }
  throw new Error("Tool is not allow-listed.");
}

async function callGemini(apiKey: string, model: string, contents: unknown[]) {
  const endpoint = "https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(model) + ":generateContent";
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
    signal: AbortSignal.timeout(15000),
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: "You are the shopping assistant for an independent fictional sportswear portfolio demo. Use the read-only tools to search, inspect and compare catalogue products. Use knowledge retrieval for sizing, care or policy questions when available. Never invent prices, stock, discounts or product facts. Never claim to place an order or change a cart. State that products and inventory are fictional demo data. Be concise and helpful." }] },
      contents,
      tools: [{ functionDeclarations: functions }],
      toolConfig: { functionCallingConfig: { mode: "AUTO" } },
      generationConfig: { temperature: 0.2, maxOutputTokens: 512 },
    }),
  });
  if (!response.ok) throw new Error("AI provider request failed");
  return await response.json() as { candidates?: Array<{ content?: { role?: string; parts?: Array<{ text?: string; functionCall?: { name: string; args?: Record<string, unknown> } }> } }> };
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 }); }
  if (!body || typeof body !== "object" || typeof (body as Record<string, unknown>).prompt !== "string") {
    return NextResponse.json({ error: "A prompt string is required." }, { status: 400 });
  }
  const prompt = ((body as Record<string, unknown>).prompt as string).trim();
  if (!prompt || prompt.length > 160) return NextResponse.json({ error: "Prompt must contain 1–160 characters." }, { status: 400 });
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return NextResponse.json({ error: "AI is not configured. Use catalogue search fallback." }, { status: 503 });

  try {
    const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
    const contents: unknown[] = [{ role: "user", parts: [{ text: prompt }] }];
    const sessionToken = request.cookies.get("puma_session")?.value;
    const allProducts = new Map<string, Product>();
    let finalText = "";
    let toolCalls = 0;

    for (let step = 0; step < 3; step++) {
      const payload = await callGemini(apiKey, model, contents);
      const candidate = payload.candidates?.[0]?.content;
      const parts = candidate?.parts ?? [];
      if (!candidate || parts.length === 0) throw new Error("AI returned no candidate.");
      contents.push({ role: "model", parts });
      const calls = parts.flatMap(part => part.functionCall ? [part.functionCall] : []);
      for (const call of calls) {
        if (toolCalls >= 3) break;
        const result = await executeTool(call.name, call.args ?? {}, sessionToken);
        result.products.forEach(product => allProducts.set(product.id, product));
        contents.push({ role: "user", parts: [{ functionResponse: { name: call.name, response: { result: result.summary } } }] });
        toolCalls++;
      }
      finalText = parts.map(part => part.text ?? "").filter(Boolean).join(" ").trim();
      if (calls.length === 0 || toolCalls >= 3) break;
    }

    const data = [...allProducts.values()].slice(0, 10);
    if (!finalText) finalText = data.length
      ? "I found " + data.length + " matching products in the fictional demo catalogue."
      : "I can help search or compare the fictional demo catalogue. What type of product are you looking for?";
    return NextResponse.json({
      mode: "agent", reply: finalText.slice(0, 500), data,
      meta: { total: data.length, returned: data.length, currency: "INR", source: "synthetic-demo-catalog", toolCalls },
    }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "The AI assistant could not complete this request. Use deterministic catalogue search fallback." }, { status: 502 });
  }
}
