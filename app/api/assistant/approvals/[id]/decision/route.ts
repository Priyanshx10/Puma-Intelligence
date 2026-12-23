import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
export const runtime = "nodejs";
export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const base = process.env.COMMERCE_API_URL, token = (await cookies()).get("puma_session")?.value;
  if (!base || !token) return NextResponse.json({ error: "Sign in to approve this action." }, { status: 401 });
  const { id } = await context.params;
  let body: unknown; try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid JSON." }, { status: 400 }); }
  try {
    const r = await fetch(new URL(`/api/v1/assistant/approvals/${encodeURIComponent(id)}/decision`, base), { method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify(body) });
    return NextResponse.json(await r.json(), { status: r.status });
  } catch { return NextResponse.json({ error: "Approval service is unavailable." }, { status: 503 }); }
}
