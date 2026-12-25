import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { getMenuBySlug } from "@/lib/data-store";
import { PublicMenuClient } from "@/components/PublicMenuClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const menu = await getMenuBySlug(slug);

  if (!menu) {
    return {
      title: "Không tìm thấy thực đơn — SnapMenu QR",
      description: "Thực đơn này không tồn tại hoặc đã bị xóa.",
    };
  }

  const totalItems = menu.categories.reduce(
    (sum, cat) => sum + cat.items.length,
    0
  );

  return {
    title: `${menu.shop.name} — Thực đơn & Bảng giá`,
    description: `Xem nhanh thực đơn ${menu.shop.name} (${totalItems} món/dịch vụ) tối ưu cho điện thoại.`,
    openGraph: {
      title: `${menu.shop.name} — Thực đơn & Bảng giá`,
      description: `Xem thực đơn trực tuyến của ${menu.shop.name} trên SnapMenu QR.`,
      type: "website",
      locale: "vi_VN",
    },
  };
}

async function PublicMenuLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const menu = await getMenuBySlug(slug);

  if (!menu) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4">
        <div className="max-w-sm rounded-[24px] bg-[var(--bg-surface)] p-6 text-center shadow-[0_12px_36px_rgba(0,0,0,0.08)]">
          <h1 className="text-lg font-bold text-[var(--text-primary)]">
            Không tìm thấy thực đơn
          </h1>
          <p className="mt-2 text-sm text-[var(--text-muted)]">
            Đường dẫn <span className="font-mono">/m/{slug}</span> không tồn
            tại hoặc chưa được xuất bản.
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex rounded-full bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-semibold text-white"
          >
            Về trang chủ
          </Link>
        </div>
      </div>
    );
  }

  return <PublicMenuClient menu={menu} />;
}

export default function PublicMenuPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-2xl px-4 py-12 text-center text-sm text-[var(--text-muted)]">
          Đang mở thực đơn...
        </div>
      }
    >
      <PublicMenuLoader params={params} />
    </Suspense>
  );
}
