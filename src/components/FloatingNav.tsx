"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { House, Plus, QrCode, Storefront } from "@phosphor-icons/react";

interface FloatingNavProps {
  onCreateClick?: () => void;
  createHref?: string;
}

export function FloatingNav({
  onCreateClick,
  createHref = "/dashboard?create=1",
}: FloatingNavProps) {
  const pathname = usePathname();
  const [visible, setVisible] = useState(true);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      const current = window.scrollY;
      if (current < 48) {
        setVisible(true);
      } else if (current > lastScrollY.current + 10) {
        setVisible(false);
      } else if (current < lastScrollY.current - 10) {
        setVisible(true);
      }
      lastScrollY.current = current;
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navItems = [
    { href: "/", label: "Trang chủ", icon: House, active: pathname === "/" },
    {
      href: "/dashboard",
      label: "Quản lý",
      icon: Storefront,
      active: pathname.startsWith("/dashboard"),
    },
    {
      href: "/m/pho-co-ha-noi",
      label: "Menu mẫu",
      icon: QrCode,
      active: pathname.startsWith("/m/"),
    },
  ];

  return (
    <div
      className={`pointer-events-none fixed inset-x-0 bottom-4 z-40 flex items-center justify-center gap-3 px-4 transition-all duration-300 ${
        visible ? "translate-y-0 opacity-100" : "translate-y-20 opacity-0"
      }`}
    >
      {/* Left: Split-Pill Navigation Dock */}
      <nav
        aria-label="Điều hướng chính"
        className="pointer-events-auto flex items-center gap-1 rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)]/95 p-1.5 shadow-[0_10px_30px_rgba(28,25,23,0.12)] backdrop-blur-md"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-label={item.label}
              className={`flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-all ${
                item.active
                  ? "bg-[var(--bg-surface-muted)] text-[var(--text-primary)] shadow-xs"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              <Icon size={18} weight={item.active ? "fill" : "regular"} />
              {item.active && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Right: Detached Circular Primary FAB */}
      {onCreateClick ? (
        <button
          id="fab-create-menu-btn"
          type="button"
          onClick={onCreateClick}
          aria-label="Tạo menu mới từ ảnh"
          className="pointer-events-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent-primary)] text-white shadow-[0_10px_28px_rgba(200,75,49,0.35)] transition hover:scale-105 hover:bg-[var(--accent-primary-hover)] active:scale-95"
        >
          <Plus size={22} weight="bold" />
        </button>
      ) : (
        <Link
          id="fab-create-menu-link"
          href={createHref}
          aria-label="Tạo menu mới từ ảnh"
          className="pointer-events-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--accent-primary)] text-white shadow-[0_10px_28px_rgba(200,75,49,0.35)] transition hover:scale-105 hover:bg-[var(--accent-primary-hover)] active:scale-95"
        >
          <Plus size={22} weight="bold" />
        </Link>
      )}
    </div>
  );
}
