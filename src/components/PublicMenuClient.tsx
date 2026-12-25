"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  MagnifyingGlass,
  QrCode,
  ShareNetwork,
  Storefront,
  X,
} from "@phosphor-icons/react";
import type { MenuDocument, MenuItem } from "@/types/menu";
import { getCategoryPalette } from "@/lib/utils";
import { ThemeToggle } from "@/components/ThemeToggle";
import { PhoneBadge } from "@/components/PhoneBadge";
import { QrShareSheet } from "@/components/QrShareSheet";
import { BottomSheet } from "@/components/BottomSheet";

interface PublicMenuClientProps {
  menu: MenuDocument;
}

export function PublicMenuClient({ menu }: PublicMenuClientProps) {
  const { shop, categories } = menu;
  const [query, setQuery] = useState("");
  const [activeCatId, setActiveCatId] = useState<string>(
    categories[0]?.id || ""
  );
  const [qrOpen, setQrOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);

  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const sectionRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const normalizedQuery = query.trim().toLowerCase();

  const filteredCategories = useMemo(() => {
    if (!normalizedQuery) return categories;
    return categories
      .map((cat) => ({
        ...cat,
        items: cat.items.filter(
          (item) =>
            item.name.toLowerCase().includes(normalizedQuery) ||
            (item.description || "").toLowerCase().includes(normalizedQuery)
        ),
      }))
      .filter((cat) => cat.items.length > 0);
  }, [categories, normalizedQuery]);

  const jumpToCategory = (catId: string) => {
    setActiveCatId(catId);
    tabRefs.current[catId]?.scrollIntoView({
      behavior: "smooth",
      inline: "center",
      block: "nearest",
    });
    sectionRefs.current[catId]?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const totalItems = categories.reduce((sum, c) => sum + c.items.length, 0);

  return (
    <div className="min-h-screen pb-16">
      {/* Sticky Shop Header */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/95 backdrop-blur-md">
        <div className="mx-auto max-w-2xl px-4 pt-4 pb-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-primary)] text-white">
                  <Storefront size={17} weight="bold" />
                </span>
                <h1 className="truncate text-lg font-bold text-[var(--text-primary)]">
                  {shop.name}
                </h1>
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[var(--status-success-bg)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--status-success-text)]">
                  {totalItems} món / dịch vụ
                </span>
                {shop.phone && <PhoneBadge phone={shop.phone} />}
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <ThemeToggle />
              <button
                id="public-share-qr-btn"
                type="button"
                onClick={() => setQrOpen(true)}
                aria-label="Mở mã QR và chia sẻ"
                className="flex h-10 w-10 items-center justify-center rounded-full text-[var(--text-secondary)] transition hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]"
              >
                <ShareNetwork size={20} weight="duotone" />
              </button>
            </div>
          </div>

          {/* Search Input */}
          <div className="relative mt-3">
            <MagnifyingGlass
              size={17}
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[var(--text-muted)]"
            />
            <input
              id="public-menu-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm nhanh tên món hoặc dịch vụ..."
              className="w-full rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] py-2.5 pr-9 pl-10 text-sm text-[var(--text-primary)] outline-none transition focus:border-[var(--accent-primary)]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Xóa tìm kiếm"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-1 text-[var(--text-muted)] hover:bg-[var(--bg-surface-muted)]"
              >
                <X size={15} weight="bold" />
              </button>
            )}
          </div>
        </div>

        {/* Folder / File-Divider Category Tabs */}
        {!normalizedQuery && categories.length > 0 && (
          <div className="mx-auto max-w-2xl px-4">
            <div className="no-scrollbar flex items-end gap-1.5 overflow-x-auto pt-1">
              {categories.map((cat, idx) => {
                const palette = getCategoryPalette(idx);
                const isActive = activeCatId === cat.id;
                return (
                  <button
                    key={cat.id}
                    ref={(el) => {
                      tabRefs.current[cat.id] = el;
                    }}
                    type="button"
                    onClick={() => jumpToCategory(cat.id)}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-t-[14px] px-3.5 py-2 text-xs font-semibold transition ${
                      isActive
                        ? `${palette.activeBg} ${palette.activeText}`
                        : `${palette.tintBg} ${palette.tintText} hover:opacity-90`
                    }`}
                  >
                    <span>{cat.name}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                        isActive
                          ? "bg-black/20 text-white"
                          : "bg-[var(--bg-surface)] text-[var(--text-primary)]"
                      }`}
                    >
                      {cat.items.length}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </header>

      {/* Edge-to-Edge Menu Sheet */}
      <main className="animate-fade-up mx-auto max-w-2xl">
        {filteredCategories.length === 0 ? (
          <div className="mx-4 mt-8 rounded-[20px] bg-[var(--bg-surface)] p-8 text-center">
            <p className="text-sm font-semibold text-[var(--text-primary)]">
              Không tìm thấy món phù hợp với &ldquo;{query}&rdquo;
            </p>
            <button
              type="button"
              onClick={() => setQuery("")}
              className="mt-3 rounded-full bg-[var(--bg-surface-muted)] px-4 py-2 text-xs font-semibold text-[var(--text-primary)]"
            >
              Xem tất cả thực đơn
            </button>
          </div>
        ) : (
          <div className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] md:mt-4 md:overflow-hidden md:rounded-[20px] md:border">
            {filteredCategories.map((cat, idx) => {
              const palette = getCategoryPalette(idx);
              return (
                <div
                  key={cat.id}
                  ref={(el) => {
                    sectionRefs.current[cat.id] = el;
                  }}
                  className="scroll-mt-40"
                >
                  {/* Borderless Tinted Group Header */}
                  <div
                    className={`flex items-center justify-between px-4 py-2.5 ${palette.tintBg}`}
                  >
                    <h2 className={`text-sm font-bold ${palette.tintText}`}>
                      {cat.name}
                    </h2>
                    <span className="font-mono text-xs font-semibold text-[var(--text-muted)]">
                      {cat.items.length}
                    </span>
                  </div>

                  {/* Flat Hairline Rows */}
                  <div className="divide-y divide-[var(--border-hairline)]">
                    {cat.items.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedItem(item)}
                        className={`flex w-full items-start justify-between gap-3 px-4 py-3.5 text-left transition hover:bg-[var(--bg-canvas)]/60 ${
                          item.is_available ? "" : "opacity-55"
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <p
                            className={`text-sm font-semibold text-[var(--text-primary)] ${
                              item.is_available ? "" : "line-through"
                            }`}
                          >
                            {item.name}
                          </p>
                          {item.description && (
                            <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-[var(--text-muted)]">
                              {item.description}
                            </p>
                          )}
                          {!item.is_available && (
                            <span className="mt-1.5 inline-block rounded-full bg-[var(--status-warning-bg)] px-2 py-0.5 text-[11px] font-semibold text-[var(--status-warning-text)]">
                              Tạm hết hôm nay
                            </span>
                          )}
                        </div>

                        <span className="shrink-0 font-mono text-sm font-bold tabular-nums text-[var(--accent-primary)]">
                          {item.price}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Footer attribution */}
        <footer className="mt-8 flex flex-col items-center gap-2 px-4 text-center text-xs text-[var(--text-muted)]">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-medium transition hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]"
          >
            <QrCode size={14} weight="duotone" className="text-[var(--accent-primary)]" />
            Tạo miễn phí với SnapMenu QR
          </Link>
        </footer>
      </main>

      {/* Item Detail Bottom Sheet */}
      <BottomSheet
        open={Boolean(selectedItem)}
        onClose={() => setSelectedItem(null)}
        title={selectedItem?.name || ""}
        footer={
          <button
            type="button"
            onClick={() => setSelectedItem(null)}
            className="w-full rounded-full bg-[var(--bg-surface-muted)] px-4 py-3 text-sm font-semibold text-[var(--text-primary)]"
          >
            Đóng
          </button>
        }
      >
        {selectedItem && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xl font-bold tabular-nums text-[var(--accent-primary)]">
                {selectedItem.price}
              </span>
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  selectedItem.is_available
                    ? "bg-[var(--status-success-bg)] text-[var(--status-success-text)]"
                    : "bg-[var(--status-warning-bg)] text-[var(--status-warning-text)]"
                }`}
              >
                {selectedItem.is_available ? "Đang phục vụ" : "Tạm hết hôm nay"}
              </span>
            </div>
            {selectedItem.description ? (
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                {selectedItem.description}
              </p>
            ) : (
              <p className="text-sm text-[var(--text-muted)]">
                Chưa có mô tả thêm cho món này.
              </p>
            )}
          </div>
        )}
      </BottomSheet>

      <QrShareSheet
        open={qrOpen}
        onClose={() => setQrOpen(false)}
        shopName={shop.name}
        slug={shop.slug}
      />
    </div>
  );
}
