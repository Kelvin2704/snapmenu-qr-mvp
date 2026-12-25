"use client";

import { useState } from "react";
import {
  Camera,
  Coffee,
  Image as ImageIcon,
  Trash,
  BowlFood,
  Sparkle,
} from "@phosphor-icons/react";
import { BottomSheet } from "@/components/BottomSheet";
import type { ExtractedMenuResult } from "@/types/menu";

interface MenuExtractorSheetProps {
  open: boolean;
  onClose: () => void;
  onExtracted: (result: ExtractedMenuResult) => void;
}

export function MenuExtractorSheet({
  open,
  onClose,
  onExtracted,
}: MenuExtractorSheetProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    const selected = Array.from(e.target.files || []);
    if (selected.length === 0) return;

    const combined = [...files, ...selected].slice(0, 3);
    for (const file of combined) {
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        setError(`File "${file.name}" không phải JPG, PNG hoặc WebP.`);
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setError(`File "${file.name}" lớn hơn 5MB.`);
        return;
      }
    }
    setFiles(combined);
    e.target.value = "";
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleExtractImages = async () => {
    if (files.length === 0) {
      setError("Vui lòng chọn ít nhất 1 ảnh menu hoặc dùng mẫu bên dưới.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const formData = new FormData();
      files.forEach((f) => formData.append("images", f));

      const res = await fetch("/api/extract-menu", {
        method: "POST",
        body: formData,
      });
      const text = await res.text();
      let data: { error?: string } & Partial<ExtractedMenuResult> = {};
      try {
        data = JSON.parse(text);
      } catch {
        throw new Error(
          res.ok
            ? "Phản hồi từ máy chủ không hợp lệ."
            : `Lỗi kết nối (${res.status}). Vui lòng thử lại.`
        );
      }
      if (!res.ok) {
        throw new Error(data.error || "Không thể trích xuất menu.");
      }

      onExtracted(data as ExtractedMenuResult);
      setFiles([]);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Đã xảy ra lỗi khi đọc ảnh."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSamplePreset = async (preset: "pho" | "cafe" | "spa") => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/extract-menu", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ samplePreset: preset }),
      });
      const text = await res.text();
      let data: { error?: string } & Partial<ExtractedMenuResult> = {};
      try {
        data = JSON.parse(text);
      } catch {
        throw new Error(
          res.ok
            ? "Phản hồi từ máy chủ không hợp lệ."
            : `Lỗi kết nối (${res.status}). Vui lòng thử lại.`
        );
      }
      if (!res.ok) throw new Error(data.error || "Không thể tải mẫu.");
      onExtracted(data as ExtractedMenuResult);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lỗi tải menu mẫu.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Tạo Menu từ ảnh chụp"
      subtitle="Chọn tối đa 3 ảnh bảng giá/menu, AI sẽ tự bóc tách danh mục & giá"
      footer={
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="w-full rounded-full px-4 py-3 text-sm font-semibold text-[var(--text-secondary)] transition hover:bg-[var(--bg-surface-muted)]"
          >
            Để sau
          </button>
          <button
            id="extract-submit-btn"
            type="button"
            disabled={loading || files.length === 0}
            onClick={handleExtractImages}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[var(--accent-primary)] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[var(--accent-primary-hover)] disabled:opacity-50"
          >
            <Sparkle size={18} weight="fill" />
            {loading ? "AI đang đọc menu..." : "Trích xuất ngay"}
          </button>
        </div>
      }
    >
      <div className="space-y-5">
        {error && (
          <div className="rounded-2xl bg-[var(--status-danger-bg)] px-4 py-3 text-sm text-[var(--status-danger-text)]">
            {error}
          </div>
        )}

        {/* Upload Zone */}
        <label
          htmlFor="menu-image-input"
          className="flex cursor-pointer flex-col items-center justify-center rounded-[20px] border border-dashed border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-7 text-center transition hover:border-[var(--accent-primary)]"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#C84B31]/10 text-[var(--accent-primary)]">
            <Camera size={24} weight="duotone" />
          </span>
          <span className="mt-3 text-sm font-semibold text-[var(--text-primary)]">
            Chạm để chọn ảnh menu (JPG, PNG, WebP)
          </span>
          <span className="mt-1 text-xs text-[var(--text-muted)]">
            Tối đa 3 ảnh, mỗi ảnh dưới 5MB. Không lưu ảnh gốc sau khi đọc xong.
          </span>
          <input
            id="menu-image-input"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={handleFileChange}
            className="sr-only"
          />
        </label>

        {/* Selected Files */}
        {files.length > 0 && (
          <div className="divide-y divide-[var(--border-hairline)] overflow-hidden rounded-2xl border border-[var(--border-hairline)]">
            {files.map((file, idx) => (
              <div
                key={`${file.name}-${idx}`}
                className="flex items-center justify-between gap-3 px-3.5 py-2.5"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <ImageIcon
                    size={18}
                    weight="duotone"
                    className="shrink-0 text-[var(--accent-primary)]"
                  />
                  <span className="truncate text-sm font-medium text-[var(--text-primary)]">
                    {file.name}
                  </span>
                  <span className="shrink-0 font-mono text-xs text-[var(--text-muted)]">
                    {(file.size / 1024).toFixed(0)} KB
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => removeFile(idx)}
                  aria-label="Xóa ảnh"
                  className="rounded-full p-1.5 text-[var(--text-muted)] transition hover:bg-[var(--status-danger-bg)] hover:text-[var(--status-danger-text)]"
                >
                  <Trash size={16} />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Quick Sample Presets */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Hoặc test nhanh bằng mẫu có sẵn
          </p>
          <div className="mt-2.5 grid grid-cols-3 gap-2">
            <button
              id="preset-pho-btn"
              type="button"
              disabled={loading}
              onClick={() => handleSamplePreset("pho")}
              className="flex flex-col items-center gap-1.5 rounded-2xl bg-[var(--bg-surface-muted)] px-3 py-3 text-xs font-semibold text-[var(--text-primary)] transition hover:opacity-85 disabled:opacity-50"
            >
              <BowlFood size={20} weight="duotone" className="text-[var(--accent-primary)]" />
              Quán Bún/Phở
            </button>
            <button
              id="preset-cafe-btn"
              type="button"
              disabled={loading}
              onClick={() => handleSamplePreset("cafe")}
              className="flex flex-col items-center gap-1.5 rounded-2xl bg-[var(--bg-surface-muted)] px-3 py-3 text-xs font-semibold text-[var(--text-primary)] transition hover:opacity-85 disabled:opacity-50"
            >
              <Coffee size={20} weight="duotone" className="text-[var(--accent-secondary)]" />
              Cà Phê
            </button>
            <button
              id="preset-spa-btn"
              type="button"
              disabled={loading}
              onClick={() => handleSamplePreset("spa")}
              className="flex flex-col items-center gap-1.5 rounded-2xl bg-[var(--bg-surface-muted)] px-3 py-3 text-xs font-semibold text-[var(--text-primary)] transition hover:opacity-85 disabled:opacity-50"
            >
              <Sparkle size={20} weight="duotone" className="text-[#2E6F40] dark:text-[#4ADE80]" />
              Nail / Spa
            </button>
          </div>
        </div>
      </div>
    </BottomSheet>
  );
}
