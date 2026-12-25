"use client";

import { useMemo, useRef, useState } from "react";
import { QRCodeCanvas, QRCodeSVG } from "qrcode.react";
import {
  Check,
  Copy,
  DownloadSimple,
  ArrowSquareOut,
} from "@phosphor-icons/react";
import { BottomSheet } from "@/components/BottomSheet";

interface QrShareSheetProps {
  open: boolean;
  onClose: () => void;
  shopName: string;
  slug: string;
}

export function QrShareSheet({
  open,
  onClose,
  shopName,
  slug,
}: QrShareSheetProps) {
  const [copied, setCopied] = useState(false);
  const canvasWrapRef = useRef<HTMLDivElement>(null);
  const svgWrapRef = useRef<HTMLDivElement>(null);

  const menuUrl = useMemo(() => {
    if (typeof window !== "undefined") {
      return `${window.location.origin}/m/${slug}`;
    }
    const base =
      process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ||
      "http://localhost:3000";
    return `${base}/m/${slug}`;
  }, [slug]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(menuUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback
    }
  };

  const handleDownloadPng = () => {
    const canvas = canvasWrapRef.current?.querySelector("canvas");
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const link = document.createElement("a");
    link.href = url;
    link.download = `qr-${slug}.png`;
    link.click();
  };

  const handleDownloadSvg = () => {
    const svg = svgWrapRef.current?.querySelector("svg");
    if (!svg) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svg);
    const blob = new Blob([source], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `qr-${slug}.svg`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Chia sẻ Menu & Mã QR"
      subtitle="In mã QR dán tại quầy/bàn hoặc copy link gửi Zalo cho khách"
      footer={
        <div className="grid grid-cols-2 gap-2.5">
          <button
            id="qr-download-png-btn"
            type="button"
            onClick={handleDownloadPng}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[var(--bg-surface-muted)] px-4 py-3 text-sm font-semibold text-[var(--text-primary)] transition hover:opacity-90"
          >
            <DownloadSimple size={18} weight="bold" />
            Tải PNG
          </button>
          <button
            id="qr-download-svg-btn"
            type="button"
            onClick={handleDownloadSvg}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[var(--accent-primary)] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[var(--accent-primary-hover)]"
          >
            <DownloadSimple size={18} weight="bold" />
            Tải SVG
          </button>
        </div>
      }
    >
      <div className="flex flex-col items-center text-center">
        <div className="rounded-[20px] bg-white p-5 shadow-[0_8px_30px_rgba(0,0,0,0.08)]">
          <div ref={canvasWrapRef}>
            <QRCodeCanvas
              value={menuUrl}
              size={208}
              level="M"
              includeMargin={false}
              bgColor="#FFFFFF"
              fgColor="#1C1917"
            />
          </div>
          {/* Hidden high-res SVG for crisp print export */}
          <div ref={svgWrapRef} className="hidden" aria-hidden="true">
            <QRCodeSVG
              value={menuUrl}
              size={512}
              level="M"
              includeMargin={true}
              bgColor="#FFFFFF"
              fgColor="#1C1917"
            />
          </div>
        </div>

        <p className="mt-4 text-sm font-semibold text-[var(--text-primary)]">
          {shopName}
        </p>
        <p className="mt-1 break-all font-mono text-xs text-[var(--text-muted)]">
          {menuUrl}
        </p>

        <div className="mt-4 grid w-full grid-cols-1 gap-2 sm:grid-cols-2">
          <button
            id="qr-copy-zalo-btn"
            type="button"
            onClick={handleCopyLink}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[var(--bg-surface-muted)] px-4 py-2.5 text-sm font-medium text-[var(--text-primary)] transition hover:opacity-85"
          >
            {copied ? (
              <>
                <Check size={17} weight="bold" className="text-[#166534]" />
                Đã copy link gửi Zalo!
              </>
            ) : (
              <>
                <Copy size={17} />
                Copy link gửi Zalo
              </>
            )}
          </button>

          <a
            id="qr-open-public-btn"
            href={`/m/${slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium text-[var(--accent-primary)] transition hover:bg-[var(--accent-primary)]/10"
          >
            <ArrowSquareOut size={17} />
            Mở trang menu
          </a>
        </div>
      </div>
    </BottomSheet>
  );
}
