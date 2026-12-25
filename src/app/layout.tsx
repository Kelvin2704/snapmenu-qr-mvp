import type { Metadata } from "next";
import { Be_Vietnam_Pro, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const beVietnamPro = Be_Vietnam_Pro({
  variable: "--font-be-vietnam",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "SnapMenu QR — Tạo Web Menu & Mã QR từ ảnh chụp trong 30 giây",
  description:
    "Biến ảnh chụp hoặc PDF bảng giá, menu lộn xộn thành trang web menu tối ưu điện thoại và mã QR in tại bàn. Chủ tiệm tự sửa giá trong 10 giây.",
  openGraph: {
    title: "SnapMenu QR — Web Menu Mobile-First & Mã QR cho Chủ Tiệm",
    description:
      "Chụp ảnh menu cũ, AI tự bóc tách thành trang web sạch đẹp + mã QR gửi Zalo cho khách.",
    type: "website",
    locale: "vi_VN",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      suppressHydrationWarning
      className={`${beVietnamPro.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen antialiased selection:bg-[#C84B31]/20 selection:text-[#C84B31]">
        {children}
      </body>
    </html>
  );
}
