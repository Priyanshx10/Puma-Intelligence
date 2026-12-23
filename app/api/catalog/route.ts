import { NextRequest, NextResponse } from "next/server";
import { catalogProducts, searchCatalog } from "@/lib/catalog";

export const runtime = "nodejs";

const allowedCategories = new Set(["all", "sportstyle", "running", "training"]);
const allowedSorts = new Set(["featured", "price-asc", "price-desc"]);

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const query = params.get("q") ?? "";
  const category = params.get("category") ?? "All";
  const size = params.get("size") ?? "";
  const sort = params.get("sort") ?? "featured";
  const rawMaxPrice = params.get("maxPrice");

  if (query.length > 120 || size.length > 12) return NextResponse.json({ error: "Search query or size is too long." }, { status: 400 });
  if (!allowedCategories.has(category.toLowerCase())) return NextResponse.json({ error: "Unsupported category." }, { status: 400 });
  if (!allowedSorts.has(sort)) return NextResponse.json({ error: "Unsupported sort order." }, { status: 400 });

  let maxPrice: number | undefined;
  if (rawMaxPrice !== null) {
    maxPrice = Number(rawMaxPrice);
    if (!Number.isSafeInteger(maxPrice) || maxPrice < 0) return NextResponse.json({ error: "maxPrice must be a non-negative integer in INR." }, { status: 400 });
  }

  const backend = process.env.COMMERCE_API_URL;
  if (backend) {
    try {
      const url = new URL("/api/v1/catalog", backend);
      if (query) url.searchParams.set("q", query);
      if (category !== "All") url.searchParams.set("category", category);
      if (maxPrice !== undefined) url.searchParams.set("maxPrice", String(maxPrice));
      const response = await fetch(url, { signal: AbortSignal.timeout(2500), headers: { Accept: "application/json" } });
      if (response.ok) {
        const payload = await response.json() as { data?: Array<{ name: string; price: number; category: string }> };
        const matches = (payload.data ?? []).flatMap(remote => {
          const local = catalogProducts.find(product => product.name === remote.name);
          return local ? [{ ...local, price: Number(remote.price), category: remote.category }] : [];
        }).filter(product => !size || product.sizes.some(item => item.toLowerCase() === size.toLowerCase()));
        if (sort === "price-asc") matches.sort((a, b) => a.price - b.price);
        if (sort === "price-desc") matches.sort((a, b) => b.price - a.price);
        const data = matches.slice(0, 12);
        return NextResponse.json({ data, meta: { total: matches.length, returned: data.length, currency: "INR", source: "spring-boot-postgresql", hasMore: matches.length > data.length } }, {
          headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=120" },
        });
      }
    } catch {
      // Keep product discovery available if the free backend service is sleeping or unavailable.
    }
  }

  const matches = searchCatalog({ query, category, size, sort, maxPrice });
  const products = matches.slice(0, 12);
  return NextResponse.json({
    data: products,
    meta: { total: matches.length, returned: products.length, currency: "INR", source: "synthetic-demo-catalog-fallback", hasMore: matches.length > products.length },
  }, { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } });
}
