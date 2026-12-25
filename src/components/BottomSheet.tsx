"use client";

import { useEffect } from "react";
import { X } from "@phosphor-icons/react";

interface BottomSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  maxWidthClass?: string;
}

export function BottomSheet({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  maxWidthClass = "md:max-w-lg",
}: BottomSheetProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 backdrop-blur-[2px] md:items-center md:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`animate-sheet-up flex max-h-[88vh] w-full flex-col overflow-hidden rounded-t-[24px] bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[0_-12px_40px_rgba(0,0,0,0.16)] md:rounded-[24px] md:shadow-[0_20px_60px_rgba(0,0,0,0.22)] ${maxWidthClass}`}
      >
        {/* Drag handle (mobile) */}
        <div className="flex justify-center pt-2.5 md:hidden">
          <span className="h-1 w-10 rounded-full bg-[var(--border-hairline)]" />
        </div>

        {/* Sticky Header */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3.5">
          <div className="min-w-0">
            <h2 className="text-base font-semibold leading-snug text-[var(--text-primary)]">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--text-secondary)] transition hover:bg-[var(--bg-surface-muted)]"
          >
            <X size={18} weight="bold" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-4 py-4">{children}</div>

        {/* Sticky Footer with Full-Width Actions */}
        {footer && (
          <div className="sticky bottom-0 z-10 border-t border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
