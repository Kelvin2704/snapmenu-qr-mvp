"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowSquareOut,
  Camera,
  Check,
  FloppyDisk,
  Plus,
  QrCode,
  SignOut,
  Storefront,
  Trash,
} from "@phosphor-icons/react";
import type { ExtractedMenuResult, MenuDocument } from "@/types/menu";
import { getCategoryPalette, slugifyVietnamese } from "@/lib/utils";
import { ThemeToggle } from "@/components/ThemeToggle";
import { FloatingNav } from "@/components/FloatingNav";
import { MenuExtractorSheet } from "@/components/MenuExtractorSheet";
import { QrShareSheet } from "@/components/QrShareSheet";
import { PhoneBadge } from "@/components/PhoneBadge";
import {
  createSupabaseBrowserClient,
  isSupabaseClientConfigured,
} from "@/lib/supabase/client";

interface EditableItem {
  id?: string;
  name: string;
  price: string;
  description: string;
  is_available: boolean;
}

interface EditableCategory {
  id?: string;
  name: string;
  items: EditableItem[];
}

interface DashboardClientProps {
  initialShops: MenuDocument[];
  userEmail?: string;
  authMode: "supabase" | "demo";
}

function toEditable(doc: MenuDocument) {
  return {
    id: doc.shop.id,
    name: doc.shop.name,
    slug: doc.shop.slug,
    phone: doc.shop.phone || "",
    categories: doc.categories.map((cat) => ({
      id: cat.id,
      name: cat.name,
      items: cat.items.map((it) => ({
        id: it.id,
        name: it.name,
        price: it.price,
        description: it.description || "",
        is_available: it.is_available,
      })),
    })),
  };
}

export function DashboardClient({
  initialShops,
  userEmail,
  authMode,
}: DashboardClientProps) {
  const router = useRouter();
  const [shops, setShops] = useState<MenuDocument[]>(initialShops);
  const [activeId, setActiveId] = useState<string | undefined>(
    initialShops[0]?.shop.id
  );

  const initialDraft = initialShops[0]
    ? toEditable(initialShops[0])
    : {
        id: undefined,
        name: "Quán Mới Của Tôi",
        slug: "quan-moi-cua-toi",
        phone: "",
        categories: [
          {
            name: "Thực Đơn Chính",
            items: [
              {
                name: "Món đặc trưng",
                price: "45.000đ",
                description: "",
                is_available: true,
              },
            ],
          },
        ],
      };

  const [shopId, setShopId] = useState<string | undefined>(initialDraft.id);
  const [shopName, setShopName] = useState(initialDraft.name);
  const [slug, setSlug] = useState(initialDraft.slug);
  const [phone, setPhone] = useState(initialDraft.phone);
  const [categories, setCategories] = useState<EditableCategory[]>(
    initialDraft.categories
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [extractorOpen, setExtractorOpen] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);

  const loadShopIntoEditor = (doc: MenuDocument) => {
    const editable = toEditable(doc);
    setActiveId(doc.shop.id);
    setShopId(editable.id);
    setShopName(editable.name);
    setSlug(editable.slug);
    setPhone(editable.phone);
    setCategories(editable.categories);
    setError(null);
  };

  const startBlankShop = () => {
    setActiveId(undefined);
    setShopId(undefined);
    setShopName("Cửa Hàng Mới");
    setSlug("cua-hang-moi");
    setPhone("");
    setCategories([
      {
        name: "Món Chính",
        items: [
          {
            name: "Món mẫu 1",
            price: "35.000đ",
            description: "",
            is_available: true,
          },
        ],
      },
    ]);
    setError(null);
  };

  const handleExtracted = (result: ExtractedMenuResult) => {
    setActiveId(undefined);
    setShopId(undefined);
    const nextName = result.shopName?.trim() || "Menu Mới Quét Từ Ảnh";
    setShopName(nextName);
    setSlug(slugifyVietnamese(nextName));
    setCategories(
      result.categories.length > 0
        ? result.categories.map((cat) => ({
            name: cat.name,
            items: cat.items.map((it) => ({
              name: it.name,
              price: it.price,
              description: it.description || "",
              is_available: true,
            })),
          }))
        : [
            {
              name: "Thực Đơn Chính",
              items: [],
            },
          ]
    );
    setToast(
      result.source === "gemini"
        ? "AI đã đọc xong menu! Rà soát nhanh rồi bấm Xuất bản."
        : "Đã nạp dữ liệu mẫu! Bạn có thể sửa giá rồi bấm Xuất bản."
    );
    setTimeout(() => setToast(null), 4000);
  };

  const handleSave = async () => {
    if (shopName.trim().length < 2) {
      setError("Tên cửa hàng cần ít nhất 2 ký tự.");
      return;
    }
    if (categories.length === 0) {
      setError("Cần ít nhất 1 danh mục món.");
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/shops", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: shopId,
          name: shopName.trim(),
          slug: slugifyVietnamese(slug || shopName),
          phone: phone.trim() || null,
          categories: categories.map((cat) => ({
            id: cat.id,
            name: cat.name.trim() || "Danh mục",
            items: cat.items
              .filter((it) => it.name.trim().length > 0)
              .map((it) => ({
                id: it.id,
                name: it.name.trim(),
                price: it.price.trim() || "Liên hệ",
                description: it.description.trim() || null,
                is_available: it.is_available,
              })),
          })),
        }),
      });

      const text = await res.text();
      let data: { error?: string; menu?: MenuDocument } = {};
      try {
        data = JSON.parse(text);
      } catch {
        throw new Error(
          res.ok
            ? "Phản hồi từ máy chủ không hợp lệ."
            : `Lỗi kết nối (${res.status}). Vui lòng thử lại.`
        );
      }
      if (!res.ok || !data.menu) {
        throw new Error(data.error || "Không thể lưu menu.");
      }

      const savedDoc = data.menu;
      setShops((prev) => {
        const exists = prev.some((s) => s.shop.id === savedDoc.shop.id);
        return exists
          ? prev.map((s) => (s.shop.id === savedDoc.shop.id ? savedDoc : s))
          : [savedDoc, ...prev];
      });
      loadShopIntoEditor(savedDoc);
      setToast("Đã xuất bản menu thành công!");
      setTimeout(() => setToast(null), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lỗi khi lưu menu.");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    if (authMode === "supabase" && isSupabaseClientConfigured()) {
      const supabase = createSupabaseBrowserClient();
      await supabase.auth.signOut();
    } else {
      await fetch("/api/demo-session", { method: "DELETE" });
    }
    router.push("/login");
    router.refresh();
  };

  const updateCategoryName = (cIdx: number, value: string) => {
    setCategories((prev) =>
      prev.map((c, idx) => (idx === cIdx ? { ...c, name: value } : c))
    );
  };

  const addCategory = () => {
    setCategories((prev) => [
      ...prev,
      {
        name: `Danh mục ${prev.length + 1}`,
        items: [
          {
            name: "Món mới",
            price: "30.000đ",
            description: "",
            is_available: true,
          },
        ],
      },
    ]);
  };

  const deleteCategory = (cIdx: number) => {
    setCategories((prev) => prev.filter((_, idx) => idx !== cIdx));
  };

  const addItem = (cIdx: number) => {
    setCategories((prev) =>
      prev.map((c, idx) =>
        idx === cIdx
          ? {
              ...c,
              items: [
                ...c.items,
                {
                  name: "",
                  price: "35.000đ",
                  description: "",
                  is_available: true,
                },
              ],
            }
          : c
      )
    );
  };

  const updateItem = (
    cIdx: number,
    iIdx: number,
    patch: Partial<EditableItem>
  ) => {
    setCategories((prev) =>
      prev.map((c, idx) =>
        idx === cIdx
          ? {
              ...c,
              items: c.items.map((it, j) =>
                j === iIdx ? { ...it, ...patch } : it
              ),
            }
          : c
      )
    );
  };

  const deleteItem = (cIdx: number, iIdx: number) => {
    setCategories((prev) =>
      prev.map((c, idx) =>
        idx === cIdx
          ? { ...c, items: c.items.filter((_, j) => j !== iIdx) }
          : c
      )
    );
  };

  const totalItems = categories.reduce((acc, c) => acc + c.items.length, 0);

  return (
    <div className="min-h-screen pb-28">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <Link
              href="/"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-primary)] text-white"
            >
              <QrCode size={19} weight="bold" />
            </Link>
            <div className="min-w-0">
              <h1 className="truncate text-sm font-bold text-[var(--text-primary)]">
                Quản lý Menu
              </h1>
              <p className="truncate text-xs text-[var(--text-muted)]">
                {userEmail || "Chế độ Demo"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <ThemeToggle />
            <button
              id="dashboard-scan-btn"
              type="button"
              onClick={() => setExtractorOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-surface-muted)] px-3.5 py-2 text-xs font-semibold text-[var(--text-primary)] transition hover:opacity-85"
            >
              <Camera size={16} weight="duotone" className="text-[var(--accent-primary)]" />
              <span className="hidden sm:inline">Quét ảnh menu</span>
            </button>
            <button
              id="dashboard-logout-btn"
              type="button"
              onClick={handleLogout}
              aria-label="Đăng xuất"
              className="flex h-9 w-9 items-center justify-center rounded-full text-[var(--text-muted)] transition hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]"
            >
              <SignOut size={18} />
            </button>
          </div>
        </div>
      </header>

      <main className="animate-fade-up mx-auto max-w-4xl pt-4">
        {/* Shop Switcher */}
        <div className="px-4">
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-2">
            {shops.map((doc) => {
              const active = doc.shop.id === activeId;
              return (
                <button
                  key={doc.shop.id}
                  type="button"
                  onClick={() => loadShopIntoEditor(doc)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition ${
                    active
                      ? "bg-[var(--accent-primary)] text-white"
                      : "bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)]"
                  }`}
                >
                  <Storefront size={14} weight={active ? "fill" : "regular"} />
                  {doc.shop.name}
                </button>
              );
            })}
            <button
              id="new-blank-shop-btn"
              type="button"
              onClick={startBlankShop}
              className="inline-flex shrink-0 items-center gap-1 rounded-full px-3.5 py-2 text-xs font-semibold text-[var(--accent-primary)] transition hover:bg-[var(--accent-primary)]/10"
            >
              <Plus size={14} weight="bold" />
              Tạo quán mới
            </button>
          </div>
        </div>

        {/* Feedback Banners */}
        {error && (
          <div className="mx-4 mt-3 rounded-2xl bg-[var(--status-danger-bg)] px-4 py-3 text-sm text-[var(--status-danger-text)]">
            {error}
          </div>
        )}
        {toast && (
          <div className="mx-4 mt-3 flex items-center gap-2 rounded-2xl bg-[var(--status-success-bg)] px-4 py-3 text-sm font-medium text-[var(--status-success-text)]">
            <Check size={17} weight="bold" />
            {toast}
          </div>
        )}

        {/* Shop Settings Card */}
        <section className="mx-4 mt-3 rounded-[20px] bg-[var(--bg-surface)] p-4 shadow-[0_6px_24px_rgba(28,25,23,0.04)]">
          <div className="grid gap-3 md:grid-cols-3">
            <div>
              <label
                htmlFor="shop-name-input"
                className="block text-xs font-semibold text-[var(--text-muted)]"
              >
                Tên cửa hàng / quán
              </label>
              <input
                id="shop-name-input"
                type="text"
                value={shopName}
                onChange={(e) => {
                  setShopName(e.target.value);
                  if (!shopId) {
                    setSlug(slugifyVietnamese(e.target.value));
                  }
                }}
                placeholder="VD: Phở Cổ Hà Nội"
                className="mt-1.5 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 text-sm font-medium text-[var(--text-primary)] outline-none focus:border-[var(--accent-primary)]"
              />
            </div>

            <div>
              <label
                htmlFor="shop-slug-input"
                className="block text-xs font-semibold text-[var(--text-muted)]"
              >
                Link menu (/m/...)
              </label>
              <input
                id="shop-slug-input"
                type="text"
                value={slug}
                onChange={(e) => setSlug(slugifyVietnamese(e.target.value))}
                placeholder="pho-co-ha-noi"
                className="mt-1.5 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 font-mono text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent-primary)]"
              />
            </div>

            <div>
              <label
                htmlFor="shop-phone-input"
                className="block text-xs font-semibold text-[var(--text-muted)]"
              >
                Số điện thoại đặt món (tuỳ chọn)
              </label>
              <input
                id="shop-phone-input"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0907123000"
                className="mt-1.5 w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3.5 py-2.5 font-mono text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent-primary)]"
              />
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-3.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-[var(--text-muted)]">
                {categories.length} danh mục • {totalItems} món
              </span>
              {phone && <PhoneBadge phone={phone} />}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {shopId && (
                <>
                  <Link
                    id="editor-preview-link"
                    href={`/m/${slug}`}
                    target="_blank"
                    className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-[var(--text-secondary)] transition hover:bg-[var(--bg-surface-muted)]"
                  >
                    <ArrowSquareOut size={15} />
                    Xem trang khách
                  </Link>
                  <button
                    id="editor-open-qr-btn"
                    type="button"
                    onClick={() => setQrOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-surface-muted)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)] transition hover:opacity-85"
                  >
                    <QrCode size={15} weight="duotone" />
                    Mã QR & Zalo
                  </button>
                </>
              )}

              <button
                id="editor-save-publish-btn"
                type="button"
                disabled={saving}
                onClick={handleSave}
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-primary)] px-5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[var(--accent-primary-hover)] disabled:opacity-60"
              >
                <FloppyDisk size={16} weight="bold" />
                {saving ? "Đang lưu..." : "Xuất bản Menu"}
              </button>
            </div>
          </div>
        </section>

        {/* Edge-to-Edge Category & Items Editor Sheet */}
        <section className="mt-5 overflow-hidden border-y border-[var(--border-hairline)] bg-[var(--bg-surface)] md:mx-4 md:rounded-[20px] md:border">
          {categories.map((cat, cIdx) => {
            const palette = getCategoryPalette(cIdx);
            return (
              <div key={cIdx} className="border-b border-[var(--border-hairline)] last:border-b-0">
                {/* Borderless Tinted Group Header */}
                <div
                  className={`flex items-center justify-between gap-2 px-4 py-2.5 ${palette.tintBg}`}
                >
                  <input
                    type="text"
                    value={cat.name}
                    onChange={(e) => updateCategoryName(cIdx, e.target.value)}
                    aria-label={`Tên danh mục ${cIdx + 1}`}
                    className={`w-full bg-transparent text-sm font-bold outline-none ${palette.tintText}`}
                  />
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => addItem(cIdx)}
                      className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)] transition hover:bg-black/5 dark:hover:bg-white/10"
                    >
                      <Plus size={14} weight="bold" />
                      Thêm món
                    </button>
                    {categories.length > 1 && (
                      <button
                        type="button"
                        onClick={() => deleteCategory(cIdx)}
                        aria-label="Xóa danh mục"
                        className="rounded-full p-1.5 text-[var(--text-muted)] transition hover:bg-[var(--status-danger-bg)] hover:text-[var(--status-danger-text)]"
                      >
                        <Trash size={15} />
                      </button>
                    )}
                  </div>
                </div>

                {/* Hairline List Rows */}
                <div className="divide-y divide-[var(--border-hairline)]">
                  {cat.items.length === 0 ? (
                    <div className="px-4 py-5 text-center text-xs text-[var(--text-muted)]">
                      Chưa có món nào trong danh mục này. Bấm &ldquo;Thêm món&rdquo; ở trên.
                    </div>
                  ) : (
                    cat.items.map((item, iIdx) => (
                      <div
                        key={iIdx}
                        className="grid grid-cols-12 items-center gap-2 px-4 py-3"
                      >
                        <div className="col-span-12 sm:col-span-5">
                          <input
                            type="text"
                            value={item.name}
                            onChange={(e) =>
                              updateItem(cIdx, iIdx, { name: e.target.value })
                            }
                            placeholder="Tên món / dịch vụ"
                            className="w-full bg-transparent text-sm font-semibold text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
                          />
                          <input
                            type="text"
                            value={item.description}
                            onChange={(e) =>
                              updateItem(cIdx, iIdx, {
                                description: e.target.value,
                              })
                            }
                            placeholder="Mô tả ngắn (tuỳ chọn)"
                            className="mt-0.5 w-full bg-transparent text-xs text-[var(--text-muted)] outline-none"
                          />
                        </div>

                        <div className="col-span-5 sm:col-span-3">
                          <input
                            type="text"
                            value={item.price}
                            onChange={(e) =>
                              updateItem(cIdx, iIdx, { price: e.target.value })
                            }
                            placeholder="45.000đ"
                            className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-1.5 font-mono text-sm font-semibold tabular-nums text-[var(--accent-primary)] outline-none focus:border-[var(--accent-primary)]"
                          />
                        </div>

                        <div className="col-span-5 flex justify-end sm:col-span-3">
                          <button
                            type="button"
                            onClick={() =>
                              updateItem(cIdx, iIdx, {
                                is_available: !item.is_available,
                              })
                            }
                            className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                              item.is_available
                                ? "bg-[var(--status-success-bg)] text-[var(--status-success-text)]"
                                : "bg-[var(--status-warning-bg)] text-[var(--status-warning-text)]"
                            }`}
                          >
                            {item.is_available ? "Còn món" : "Tạm hết"}
                          </button>
                        </div>

                        <div className="col-span-2 flex justify-end sm:col-span-1">
                          <button
                            type="button"
                            onClick={() => deleteItem(cIdx, iIdx)}
                            aria-label="Xóa món"
                            className="rounded-full p-2 text-[var(--text-muted)] transition hover:bg-[var(--status-danger-bg)] hover:text-[var(--status-danger-text)]"
                          >
                            <Trash size={16} />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })}

          <div className="bg-[var(--bg-canvas)]/50 px-4 py-3">
            <button
              id="editor-add-category-btn"
              type="button"
              onClick={addCategory}
              className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-[var(--accent-primary)] transition hover:bg-[var(--accent-primary)]/10"
            >
              <Plus size={15} weight="bold" />
              Thêm danh mục mới
            </button>
          </div>
        </section>
      </main>

      <FloatingNav onCreateClick={() => setExtractorOpen(true)} />

      <MenuExtractorSheet
        open={extractorOpen}
        onClose={() => setExtractorOpen(false)}
        onExtracted={handleExtracted}
      />

      <QrShareSheet
        open={qrOpen}
        onClose={() => setQrOpen(false)}
        shopName={shopName}
        slug={slug}
      />
    </div>
  );
}
