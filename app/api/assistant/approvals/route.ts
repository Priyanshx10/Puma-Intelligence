import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
export const runtime = "nodejs";
async function auth() { return (await cookies()).get("puma_session")?.value; }
export async function GET() {
  const base = process.env.COMMERCE_API_URL, token = await auth();
  if (!base || !token) return NextResponse.json({ error: "Sign in to view approval requests." }, { status: 401 });
  try { const r = await fetch(new URL("/api/v1/assistant/approvals", base), { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" }); return NextResponse.json(await r.json(), { status: r.status }); }
  catch { return NextResponse.json({ error: "Approval service is unavailable." }, { status: 503 }); }
}
export async function POST(request: NextRequest) {
  const base = process.env.COMMERCE_API_URL, token = await auth();
  if (!base || !token) return NextResponse.json({ error: "Sign in before requesting an assistant action." }, { status: 401 });
  let body: unknown; try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid JSON." }, { status: 400 }); }
  try { const r = await fetch(new URL("/api/v1/assistant/approvals", base), { method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify(body) }); return NextResponse.json(await r.json(), { status: r.status }); }
  catch { return NextResponse.json({ error: "Approval service is unavailable." }, { status: 503 }); }
}
