import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { cookies } from "next/headers";
import type { Category, MenuDocument, MenuItem, Shop } from "@/types/menu";
import {
  createSupabaseServerClient,
  isSupabaseConfigured,
} from "@/lib/supabase/server";
import { slugifyVietnamese } from "@/lib/utils";

export const DEMO_AUTH_COOKIE = "snapmenu_demo_user";
export const DEMO_OWNER_ID = "demo-owner-001";

const DEMO_DB_PATH = path.join(process.cwd(), ".snapmenu-demo-db.json");

interface DemoDbShape {
  menus: MenuDocument[];
}

function buildSeedMenus(): MenuDocument[] {
  const shop1Id = "11111111-1111-4111-8111-111111111111";
  const cat1a = "21111111-1111-4111-8111-111111111111";
  const cat1b = "21111111-1111-4111-8111-111111111112";
  const cat1c = "21111111-1111-4111-8111-111111111113";

  const shop2Id = "11111111-1111-4111-8111-222222222222";
  const cat2a = "22222222-1111-4111-8111-222222222221";
  const cat2b = "22222222-1111-4111-8111-222222222222";

  return [
    {
      shop: {
        id: shop1Id,
        owner_id: DEMO_OWNER_ID,
        name: "Phở Cổ Hà Nội — Chi Nhánh Quận 1",
        slug: "pho-co-ha-noi",
        phone: "0907123000",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      categories: [
        {
          id: cat1a,
          shop_id: shop1Id,
          name: "Phở Bò Truyền Thống",
          sort_order: 0,
          items: [
            {
              id: "31111111-1111-4111-8111-111111111101",
              category_id: cat1a,
              name: "Phở Tái Nạm Gầu",
              price: "65.000đ",
              description: "Nước dùng ninh xương bò 12 tiếng, hành trần thơm",
              is_available: true,
              sort_order: 0,
            },
            {
              id: "31111111-1111-4111-8111-111111111102",
              category_id: cat1a,
              name: "Phở Đặc Biệt (Full Topping)",
              price: "85.000đ",
              description: "Tái, nạm, gầu, gân, bò viên & trứng chần",
              is_available: true,
              sort_order: 1,
            },
            {
              id: "31111111-1111-4111-8111-111111111103",
              category_id: cat1a,
              name: "Phở Bò Viên",
              price: "55.000đ",
              description: "Bò viên gân dai giòn nhà làm",
              is_available: false,
              sort_order: 2,
            },
          ],
        },
        {
          id: cat1b,
          shop_id: shop1Id,
          name: "Món Kèm & Quẩy",
          sort_order: 1,
          items: [
            {
              id: "31111111-1111-4111-8111-111111111104",
              category_id: cat1b,
              name: "Quẩy Giòn (Đĩa 3 cái)",
              price: "12.000đ",
              description: "Chiên mới mỗi sáng",
              is_available: true,
              sort_order: 0,
            },
            {
              id: "31111111-1111-4111-8111-111111111105",
              category_id: cat1b,
              name: "Chén Thịt Tái / Trứng Chần",
              price: "25.000đ",
              description: null,
              is_available: true,
              sort_order: 1,
            },
          ],
        },
        {
          id: cat1c,
          shop_id: shop1Id,
          name: "Đồ Uống Giải Nhiệt",
          sort_order: 2,
          items: [
            {
              id: "31111111-1111-4111-8111-111111111106",
              category_id: cat1c,
              name: "Trà Đá Thơm",
              price: "5.000đ",
              description: null,
              is_available: true,
              sort_order: 0,
            },
            {
              id: "31111111-1111-4111-8111-111111111107",
              category_id: cat1c,
              name: "Sữa Đậu Nành Lá Dứa",
              price: "18.000đ",
              description: "Ít đường, nấu mỗi ngày",
              is_available: true,
              sort_order: 1,
            },
          ],
        },
      ],
    },
    {
      shop: {
        id: shop2Id,
        owner_id: DEMO_OWNER_ID,
        name: "Tiệm Trà Chanh Cam Sả",
        slug: "tiem-tra-chanh-cam-sa",
        phone: "0938456789",
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      categories: [
        {
          id: cat2a,
          shop_id: shop2Id,
          name: "Trà Trái Cây Tươi",
          sort_order: 0,
          items: [
            {
              id: "32222222-1111-4111-8111-222222222201",
              category_id: cat2a,
              name: "Trà Đào Cam Sả (Size L)",
              price: "35.000đ",
              description: "Đào miếng giòn, sả tươi đập dập",
              is_available: true,
              sort_order: 0,
            },
            {
              id: "32222222-1111-4111-8111-222222222202",
              category_id: cat2a,
              name: "Trà Chanh Giã Tay",
              price: "28.000đ",
              description: "Chanh Quảng Đông thơm nồng",
              is_available: true,
              sort_order: 1,
            },
          ],
        },
        {
          id: cat2b,
          shop_id: shop2Id,
          name: "Topping Thêm",
          sort_order: 1,
          items: [
            {
              id: "32222222-1111-4111-8111-222222222203",
              category_id: cat2b,
              name: "Trân Châu Trắng Giòn",
              price: "8.000đ",
              description: null,
              is_available: true,
              sort_order: 0,
            },
          ],
        },
      ],
    },
  ];
}

async function readDemoDb(): Promise<DemoDbShape> {
  try {
    const raw = await fs.readFile(DEMO_DB_PATH, "utf-8");
    const parsed = JSON.parse(raw) as DemoDbShape;
    if (Array.isArray(parsed.menus)) {
      return parsed;
    }
  } catch {
    // Initialize seed on first read
  }
  const initial: DemoDbShape = { menus: buildSeedMenus() };
  await writeDemoDb(initial);
  return initial;
}

async function writeDemoDb(data: DemoDbShape): Promise<void> {
  await fs.writeFile(DEMO_DB_PATH, JSON.stringify(data, null, 2), "utf-8");
}

export async function getAuthenticatedUser(): Promise<{
  id: string;
  email?: string;
  mode: "supabase" | "demo";
} | null> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return null;
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;
    return { id: user.id, email: user.email, mode: "supabase" };
  }

  const cookieStore = await cookies();
  const demoUser = cookieStore.get(DEMO_AUTH_COOKIE)?.value;
  if (demoUser) {
    return {
      id: demoUser,
      email: "chu-tiem@demo.snapmenu.vn",
      mode: "demo",
    };
  }
  return null;
}

export async function listOwnerShops(ownerId: string): Promise<MenuDocument[]> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return [];
    const { data: shops, error } = await supabase
      .from("shops")
      .select("*")
      .eq("owner_id", ownerId)
      .order("created_at", { ascending: false });

    if (error || !shops) return [];

    const results: MenuDocument[] = [];
    for (const shop of shops as Shop[]) {
      const menu = await getMenuBySlug(shop.slug);
      if (menu) results.push(menu);
    }
    return results;
  }

  const db = await readDemoDb();
  return db.menus.filter((m) => m.shop.owner_id === ownerId);
}

export async function getMenuBySlug(slug: string): Promise<MenuDocument | null> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return null;

    const { data: shop, error: shopError } = await supabase
      .from("shops")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();

    if (shopError || !shop) return null;

    const { data: categories } = await supabase
      .from("categories")
      .select("*")
      .eq("shop_id", shop.id)
      .order("sort_order", { ascending: true });

    const catList = (categories || []) as Omit<Category, "items">[];
    const catIds = catList.map((c) => c.id);

    let items: MenuItem[] = [];
    if (catIds.length > 0) {
      const { data: rawItems } = await supabase
        .from("items")
        .select("*")
        .in("category_id", catIds)
        .order("sort_order", { ascending: true });
      items = (rawItems || []) as MenuItem[];
    }

    return {
      shop: shop as Shop,
      categories: catList.map((cat) => ({
        ...cat,
        items: items.filter((it) => it.category_id === cat.id),
      })),
    };
  }

  const db = await readDemoDb();
  return db.menus.find((m) => m.shop.slug === slug) ?? null;
}

export async function getShopMenuById(
  id: string,
  ownerId: string
): Promise<MenuDocument | null> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return null;
    const { data: shop } = await supabase
      .from("shops")
      .select("slug, owner_id")
      .eq("id", id)
      .maybeSingle();
    if (!shop || shop.owner_id !== ownerId) return null;
    return getMenuBySlug(shop.slug);
  }

  const db = await readDemoDb();
  return (
    db.menus.find((m) => m.shop.id === id && m.shop.owner_id === ownerId) ??
    null
  );
}

export interface SaveMenuPayload {
  id?: string;
  name: string;
  slug?: string;
  phone?: string | null;
  categories: {
    id?: string;
    name: string;
    items: {
      id?: string;
      name: string;
      price: string;
      description?: string | null;
      is_available: boolean;
    }[];
  }[];
}

export async function upsertShopMenu(
  ownerId: string,
  payload: SaveMenuPayload
): Promise<MenuDocument> {
  const cleanName = payload.name.trim();
  const baseSlug = slugifyVietnamese(payload.slug?.trim() || cleanName);

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      throw new Error("Supabase chưa được cấu hình.");
    }

    let shopId = payload.id;
    let finalSlug = baseSlug;

    if (shopId) {
      const { data: existing } = await supabase
        .from("shops")
        .select("id, owner_id, slug")
        .eq("id", shopId)
        .maybeSingle();
      if (!existing || existing.owner_id !== ownerId) {
        throw new Error("Không tìm thấy cửa hàng hoặc bạn không có quyền sửa.");
      }

      const { error: updateErr } = await supabase
        .from("shops")
        .update({
          name: cleanName,
          slug: finalSlug,
          phone: payload.phone?.trim() || null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", shopId);

      if (updateErr) {
        throw new Error(updateErr.message);
      }

      // Replace categories & items cleanly
      await supabase.from("categories").delete().eq("shop_id", shopId);
    } else {
      // Ensure unique slug
      const { data: slugCheck } = await supabase
        .from("shops")
        .select("id")
        .eq("slug", finalSlug)
        .maybeSingle();
      if (slugCheck) {
        finalSlug = `${baseSlug}-${crypto.randomBytes(2).toString("hex")}`;
      }

      const { data: created, error: insertErr } = await supabase
        .from("shops")
        .insert({
          owner_id: ownerId,
          name: cleanName,
          slug: finalSlug,
          phone: payload.phone?.trim() || null,
        })
        .select("*")
        .single();

      if (insertErr || !created) {
        throw new Error(insertErr?.message || "Không thể tạo cửa hàng.");
      }
      shopId = created.id;
    }

    for (let cIdx = 0; cIdx < payload.categories.length; cIdx++) {
      const cat = payload.categories[cIdx];
      const { data: insertedCat, error: catErr } = await supabase
        .from("categories")
        .insert({
          shop_id: shopId,
          name: cat.name.trim(),
          sort_order: cIdx,
        })
        .select("*")
        .single();

      if (catErr || !insertedCat) {
        throw new Error(catErr?.message || "Lỗi lưu danh mục.");
      }

      if (cat.items.length > 0) {
        const itemsToInsert = cat.items.map((item, iIdx) => ({
          category_id: insertedCat.id,
          name: item.name.trim(),
          price: item.price.trim(),
          description: item.description?.trim() || null,
          is_available: item.is_available,
          sort_order: iIdx,
        }));
        const { error: itemsErr } = await supabase
          .from("items")
          .insert(itemsToInsert);
        if (itemsErr) {
          throw new Error(itemsErr.message);
        }
      }
    }

    const saved = await getMenuBySlug(finalSlug);
    if (!saved) throw new Error("Không thể tải lại menu sau khi lưu.");
    return saved;
  }

  // Demo Mode
  const db = await readDemoDb();
  const now = new Date().toISOString();

  let shopId = payload.id;
  let finalSlug = baseSlug;

  const existingIdx = shopId
    ? db.menus.findIndex(
        (m) => m.shop.id === shopId && m.shop.owner_id === ownerId
      )
    : -1;

  if (existingIdx >= 0) {
    // Check slug collision with other shops
    const collision = db.menus.some(
      (m, idx) => idx !== existingIdx && m.shop.slug === finalSlug
    );
    if (collision) {
      finalSlug = `${baseSlug}-${crypto.randomBytes(2).toString("hex")}`;
    }
  } else {
    shopId = crypto.randomUUID();
    const collision = db.menus.some((m) => m.shop.slug === finalSlug);
    if (collision) {
      finalSlug = `${baseSlug}-${crypto.randomBytes(2).toString("hex")}`;
    }
  }

  const shop: Shop = {
    id: shopId!,
    owner_id: ownerId,
    name: cleanName,
    slug: finalSlug,
    phone: payload.phone?.trim() || null,
    created_at:
      existingIdx >= 0 ? db.menus[existingIdx].shop.created_at : now,
    updated_at: now,
  };

  const categories: Category[] = payload.categories.map((cat, cIdx) => {
    const catId = cat.id || crypto.randomUUID();
    return {
      id: catId,
      shop_id: shop.id,
      name: cat.name.trim(),
      sort_order: cIdx,
      items: cat.items.map((item, iIdx) => ({
        id: item.id || crypto.randomUUID(),
        category_id: catId,
        name: item.name.trim(),
        price: item.price.trim(),
        description: item.description?.trim() || null,
        is_available: item.is_available,
        sort_order: iIdx,
      })),
    };
  });

  const doc: MenuDocument = { shop, categories };

  if (existingIdx >= 0) {
    db.menus[existingIdx] = doc;
  } else {
    db.menus.unshift(doc);
  }

  await writeDemoDb(db);
  return doc;
}

export async function deleteShopById(
  id: string,
  ownerId: string
): Promise<boolean> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return false;
    const { error } = await supabase
      .from("shops")
      .delete()
      .eq("id", id)
      .eq("owner_id", ownerId);
    return !error;
  }

  const db = await readDemoDb();
  const next = db.menus.filter(
    (m) => !(m.shop.id === id && m.shop.owner_id === ownerId)
  );
  if (next.length === db.menus.length) return false;
  await writeDemoDb({ menus: next });
  return true;
}
