import { NextResponse } from "next/server";
import { getMenuBySlug } from "@/lib/data-store";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const menu = await getMenuBySlug(slug);
  if (!menu) {
    return NextResponse.json(
      { error: "Không tìm thấy thực đơn này." },
      { status: 404 }
    );
  }
  return NextResponse.json({ menu });
}
