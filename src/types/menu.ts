export interface MenuItem {
  id: string;
  category_id: string;
  name: string;
  price: string;
  description?: string | null;
  is_available: boolean;
  sort_order: number;
}

export interface Category {
  id: string;
  shop_id: string;
  name: string;
  sort_order: number;
  items: MenuItem[];
}

export interface Shop {
  id: string;
  owner_id: string;
  name: string;
  slug: string;
  phone?: string | null;
  created_at: string;
  updated_at?: string;
}

export interface MenuDocument {
  shop: Shop;
  categories: Category[];
}

export interface ExtractedItemInput {
  name: string;
  price: string;
  description?: string;
}

export interface ExtractedCategoryInput {
  name: string;
  items: ExtractedItemInput[];
}

export interface ExtractedMenuResult {
  shopName?: string;
  categories: ExtractedCategoryInput[];
  source: "gemini" | "demo";
}
