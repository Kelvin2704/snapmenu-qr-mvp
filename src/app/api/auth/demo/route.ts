import { NextResponse } from "next/server";
import { DEMO_AUTH_COOKIE, DEMO_OWNER_ID } from "@/lib/data-store";

export async function POST() {
  const response = NextResponse.json({
    ok: true,
    user: { id: DEMO_OWNER_ID, email: "chu-tiem@demo.snapmenu.vn", mode: "demo" },
  });

  response.cookies.set(DEMO_AUTH_COOKIE, DEMO_OWNER_ID, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(DEMO_AUTH_COOKIE);
  return response;
}
