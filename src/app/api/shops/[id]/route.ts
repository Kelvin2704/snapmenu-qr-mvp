import { NextResponse } from "next/server";
import {
  deleteShopById,
  getAuthenticatedUser,
  getShopMenuById,
} from "@/lib/data-store";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: "Chưa đăng nhập." }, { status: 401 });
  }

  const { id } = await context.params;
  const menu = await getShopMenuById(id, user.id);
  if (!menu) {
    return NextResponse.json(
      { error: "Không tìm thấy cửa hàng." },
      { status: 404 }
    );
  }

  return NextResponse.json({ menu });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json({ error: "Chưa đăng nhập." }, { status: 401 });
  }

  const { id } = await context.params;
  const deleted = await deleteShopById(id, user.id);
  if (!deleted) {
    return NextResponse.json(
      { error: "Không tìm thấy hoặc không có quyền xóa." },
      { status: 404 }
    );
  }

  return NextResponse.json({ ok: true });
}
