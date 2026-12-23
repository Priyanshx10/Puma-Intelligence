import { NextResponse } from "next/server";
import { cookies } from "next/headers";
export const runtime = "nodejs";
export async function GET() {
  const base = process.env.COMMERCE_API_URL;
  const token = (await cookies()).get("puma_session")?.value;
  if (!base || !token) return NextResponse.json({ user: null }, { status: 200 });
  try {
    const upstream = await fetch(new URL("/api/v1/me", base), { headers: { Authorization: `Bearer ${token}` }, cache: "no-store", signal: AbortSignal.timeout(4000) });
    if (!upstream.ok) return NextResponse.json({ user: null }, { status: 200 });
    return NextResponse.json({ user: await upstream.json() });
  } catch { return NextResponse.json({ user: null }, { status: 200 }); }
}
