import { NextRequest, NextResponse } from "next/server";
import { searchCatalog } from "@/lib/catalog";

export const runtime = "nodejs";

const allowedCategories = new Set(["all", "sportstyle", "running", "training"]);
const allowedSorts = new Set(["featured", "price-asc", "price-desc"]);

export function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const query = params.get("q") ?? "";
  const category = params.get("category") ?? "All";
  const size = params.get("size") ?? "";
  const sort = params.get("sort") ?? "featured";
  const rawMaxPrice = params.get("maxPrice");

  if (query.length > 120 || size.length > 12) {
    return NextResponse.json({ error: "Search query or size is too long." }, { status: 400 });
  }

  if (!allowedCategories.has(category.toLowerCase())) {
    return NextResponse.json({ error: "Unsupported category." }, { status: 400 });
  }

  if (!allowedSorts.has(sort)) {
    return NextResponse.json({ error: "Unsupported sort order." }, { status: 400 });
  }

  let maxPrice: number | undefined;
  if (rawMaxPrice !== null) {
    maxPrice = Number(rawMaxPrice);
    if (!Number.isSafeInteger(maxPrice) || maxPrice < 0) {
      return NextResponse.json({ error: "maxPrice must be a non-negative integer in INR." }, { status: 400 });
    }
  }

  const matches = searchCatalog({ query, category, size, sort, maxPrice });
  const products = matches.slice(0, 12);

  return NextResponse.json({
    data: products,
    meta: {
      total: matches.length,
      returned: products.length,
      currency: "INR",
      source: "synthetic-demo-catalog",
      hasMore: matches.length > products.length,
    },
  }, {
    headers: {
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
    },
  });
}
