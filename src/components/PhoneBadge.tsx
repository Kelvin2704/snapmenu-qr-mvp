"use client";

import { useState } from "react";
import { Eye, EyeSlash, Phone } from "@phosphor-icons/react";
import { formatPhoneReadable, maskPhone } from "@/lib/utils";

interface PhoneBadgeProps {
  phone?: string | null;
}

export function PhoneBadge({ phone }: PhoneBadgeProps) {
  const [revealed, setRevealed] = useState(false);

  if (!phone) return null;

  return (
    <div className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-surface-muted)] px-3 py-1 text-xs font-medium text-[var(--text-secondary)]">
      <Phone size={14} weight="duotone" className="text-[var(--accent-primary)]" />
      {revealed ? (
        <a
          href={`tel:${phone.replace(/\s+/g, "")}`}
          className="font-mono tabular-nums underline-offset-2 hover:underline"
        >
          {formatPhoneReadable(phone)}
        </a>
      ) : (
        <span className="font-mono tabular-nums">{maskPhone(phone)}</span>
      )}
      <button
        type="button"
        onClick={() => setRevealed((prev) => !prev)}
        aria-label={revealed ? "Ẩn số điện thoại" : "Hiện số điện thoại"}
        className="ml-0.5 rounded-full p-1 text-[var(--text-muted)] transition hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]"
      >
        {revealed ? <EyeSlash size={13} /> : <Eye size={13} />}
      </button>
    </div>
  );
}
