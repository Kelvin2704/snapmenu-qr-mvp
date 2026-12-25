import { Suspense } from "react";
import { redirect } from "next/navigation";
import type { Metadata } from "next";
import { getAuthenticatedUser, listOwnerShops } from "@/lib/data-store";
import { DashboardClient } from "@/components/DashboardClient";

export const metadata: Metadata = {
  title: "Quản lý Menu — SnapMenu QR",
  description: "Chỉnh sửa bảng giá, bật tắt món và tải mã QR cho cửa hàng.",
};

async function DashboardLoader() {
  const user = await getAuthenticatedUser();
  if (!user) {
    redirect("/login");
  }

  const shops = await listOwnerShops(user.id);

  return (
    <DashboardClient
      initialShops={shops}
      userEmail={user.email}
      authMode={user.mode}
    />
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-4 py-12 text-center text-sm text-[var(--text-muted)]">
          Đang tải bảng quản lý menu...
        </div>
      }
    >
      <DashboardLoader />
    </Suspense>
  );
}
