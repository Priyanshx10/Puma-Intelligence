import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
export const runtime = "nodejs";
export async function POST(request: NextRequest) {
  const base = process.env.COMMERCE_API_URL;
  if (!base) return NextResponse.json({ error: "The account service is not configured." }, { status: 503 });
  let body: unknown; try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid JSON." }, { status: 400 }); }
  try {
    const upstream = await fetch(new URL("/api/v1/auth/register", base), { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: AbortSignal.timeout(5000) });
    const payload = await upstream.json();
    if (!upstream.ok) return NextResponse.json({ error: payload.message ?? payload.error ?? "Registration failed." }, { status: upstream.status });
    const jar = await cookies();
    jar.set("puma_session", payload.accessToken, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 3600 });
    return NextResponse.json({ user: payload.user, expiresAt: payload.expiresAt });
  } catch { return NextResponse.json({ error: "Account service is unavailable." }, { status: 503 }); }
}
