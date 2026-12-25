import { NextResponse } from "next/server";
import { z } from "zod";
import {
  getAuthenticatedUser,
  listOwnerShops,
  upsertShopMenu,
} from "@/lib/data-store";

const ItemSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(1, "Tên món không được để trống").max(120),
  price: z.string().trim().min(1, "Giá không được để trống").max(40),
  description: z.string().max(240).nullable().optional(),
  is_available: z.boolean().default(true),
});

const CategorySchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(1, "Tên danh mục không được để trống").max(80),
  items: z.array(ItemSchema),
});

const SaveMenuSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(2, "Tên cửa hàng tối thiểu 2 ký tự").max(100),
  slug: z.string().trim().max(80).optional(),
  phone: z.string().trim().max(20).nullable().optional(),
  categories: z
    .array(CategorySchema)
    .min(1, "Menu cần ít nhất 1 danh mục"),
});

export async function GET() {
  const user = await getAuthenticatedUser();
  if (!user) {
    return NextResponse.json(
      { error: "Vui lòng đăng nhập để xem danh sách menu." },
      { status: 401 }
    );
  }

  const shops = await listOwnerShops(user.id);
  return NextResponse.json({ shops, user });
}

export async function POST(request: Request) {
  try {
    const user = await getAuthenticatedUser();
    if (!user) {
      return NextResponse.json(
        { error: "Vui lòng đăng nhập để lưu menu." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const parsed = SaveMenuSchema.safeParse(body);

    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message || "Dữ liệu không hợp lệ.";
      return NextResponse.json({ error: firstIssue }, { status: 400 });
    }

    const saved = await upsertShopMenu(user.id, parsed.data);
    return NextResponse.json({ menu: saved });
  } catch (error) {
    console.error("[api/shops POST] error:", error);
    const message =
      error instanceof Error ? error.message : "Lỗi khi lưu menu.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
