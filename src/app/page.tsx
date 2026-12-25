import Link from "next/link";
import {
  ArrowRight,
  Camera,
  CheckCircle,
  QrCode,
  SlidersHorizontal,
  Sparkle,
} from "@phosphor-icons/react/dist/ssr";
import { ThemeToggle } from "@/components/ThemeToggle";
import { FloatingNav } from "@/components/FloatingNav";

export default function HomePage() {
  return (
    <div className="min-h-screen pb-28">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent-primary)] text-white shadow-xs">
              <QrCode size={20} weight="bold" />
            </span>
            <span className="text-base font-bold tracking-tight text-[var(--text-primary)]">
              SnapMenu QR
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link
              id="header-login-link"
              href="/login"
              className="rounded-full px-4 py-2 text-sm font-medium text-[var(--text-secondary)] transition hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]"
            >
              Đăng nhập
            </Link>
            <Link
              id="header-start-link"
              href="/dashboard"
              className="rounded-full bg-[var(--accent-primary)] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[var(--accent-primary-hover)]"
            >
              Tạo Menu
            </Link>
          </div>
        </div>
      </header>

      <main className="animate-fade-up mx-auto max-w-5xl px-4 pt-10 md:pt-14">
        {/* Hero */}
        <section className="grid items-center gap-10 md:grid-cols-12">
          <div className="md:col-span-7">
            <p className="text-sm font-semibold tracking-wide text-[var(--accent-primary)]">
              Dành cho quán ăn, cà phê, tiệm nail/spa & xưởng dịch vụ
            </p>
            <h1 className="mt-3 text-3xl font-bold leading-[1.18] tracking-tight text-[var(--text-primary)] md:text-[42px]">
              Chụp ảnh bảng giá cũ, có ngay Web Menu & Mã QR trong 30 giây
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-[var(--text-secondary)]">
              Không còn gửi ảnh mờ qua Zalo khiến khách phải phóng to thu nhỏ.
              Khi tăng giá hay hết món, chủ tiệm tự sửa trong 10 giây — không
              cần thuê thiết kế.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                id="hero-create-menu-btn"
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-full bg-[var(--accent-primary)] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(200,75,49,0.28)] transition hover:bg-[var(--accent-primary-hover)]"
              >
                Tạo Menu từ ảnh ngay
                <ArrowRight size={18} weight="bold" />
              </Link>
              <Link
                id="hero-sample-menu-btn"
                href="/m/pho-co-ha-noi"
                className="inline-flex items-center gap-2 rounded-full px-5 py-3.5 text-sm font-semibold text-[var(--text-primary)] transition hover:bg-[var(--bg-surface-muted)]"
              >
                <QrCode size={18} weight="duotone" />
                Xem Menu mẫu trên điện thoại
              </Link>
            </div>

            <div className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle size={16} weight="fill" className="text-[#2E6F40] dark:text-[#4ADE80]" />
                Tối ưu 4G, mở tức thì
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle size={16} weight="fill" className="text-[#2E6F40] dark:text-[#4ADE80]" />
                Tải mã QR PNG/SVG in tại bàn
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle size={16} weight="fill" className="text-[#2E6F40] dark:text-[#4ADE80]" />
                100% dữ liệu menu công khai
              </span>
            </div>
          </div>

          {/* Mobile Menu Preview Card */}
          <div className="md:col-span-5">
            <div className="overflow-hidden rounded-[24px] bg-[var(--bg-surface)] shadow-[0_18px_50px_rgba(28,25,23,0.09)]">
              <div className="border-b border-[var(--border-hairline)] px-4 py-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-medium text-[var(--text-muted)]">
                      snapmenu.vn/m/pho-co-ha-noi
                    </p>
                    <p className="mt-0.5 text-base font-bold text-[var(--text-primary)]">
                      Phở Cổ Hà Nội — Q.1
                    </p>
                  </div>
                  <span className="rounded-full bg-[var(--status-success-bg)] px-2.5 py-1 text-xs font-semibold text-[var(--status-success-text)]">
                    Đang mở
                  </span>
                </div>
              </div>

              <div className="bg-[#C84B31]/10 px-4 py-2 text-xs font-semibold text-[#A33821] dark:bg-[#E56B4E]/15 dark:text-[#F4937B]">
                Phở Bò Truyền Thống
              </div>

              <div className="divide-y divide-[var(--border-hairline)]">
                <div className="flex items-start justify-between gap-3 px-4 py-3.5">
                  <div>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">
                      Phở Tái Nạm Gầu
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                      Nước dùng ninh xương bò 12 tiếng
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-sm font-semibold tabular-nums text-[var(--accent-primary)]">
                    65.000đ
                  </span>
                </div>

                <div className="flex items-start justify-between gap-3 px-4 py-3.5">
                  <div>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">
                      Phở Đặc Biệt (Full Topping)
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                      Tái, nạm, gầu, gân, bò viên & trứng
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-sm font-semibold tabular-nums text-[var(--accent-primary)]">
                    85.000đ
                  </span>
                </div>

                <div className="flex items-start justify-between gap-3 px-4 py-3.5 opacity-60">
                  <div>
                    <p className="text-sm font-semibold line-through text-[var(--text-primary)]">
                      Phở Bò Viên
                    </p>
                    <span className="mt-1 inline-block rounded-full bg-[var(--status-warning-bg)] px-2 py-0.5 text-[11px] font-semibold text-[var(--status-warning-text)]">
                      Tạm hết hôm nay
                    </span>
                  </div>
                  <span className="shrink-0 font-mono text-sm font-semibold tabular-nums text-[var(--text-muted)]">
                    55.000đ
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3-Step Workflow */}
        <section className="mt-14">
          <h2 className="text-lg font-bold text-[var(--text-primary)]">
            Quy trình 3 bước cho chủ tiệm bận rộn
          </h2>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <div className="rounded-[20px] bg-[var(--bg-surface)] p-5 shadow-[0_6px_24px_rgba(28,25,23,0.04)]">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#C84B31]/10 text-[var(--accent-primary)]">
                <Camera size={20} weight="duotone" />
              </div>
              <h3 className="mt-3.5 text-base font-semibold text-[var(--text-primary)]">
                1. Chụp hoặc chọn ảnh menu
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                Chọn 1–3 ảnh chụp bảng giá viết tay, menu in giấy hoặc tờ rơi cũ.
              </p>
            </div>

            <div className="rounded-[20px] bg-[var(--bg-surface)] p-5 shadow-[0_6px_24px_rgba(28,25,23,0.04)]">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#B45309]/10 text-[var(--accent-secondary)]">
                <Sparkle size={20} weight="duotone" />
              </div>
              <h3 className="mt-3.5 text-base font-semibold text-[var(--text-primary)]">
                2. AI bóc tách & sửa trong 10s
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                Gemini Flash tự chia danh mục, tên món và giá. Bạn rà soát nhanh
                trên bảng và bấm Xuất bản.
              </p>
            </div>

            <div className="rounded-[20px] bg-[var(--bg-surface)] p-5 shadow-[0_6px_24px_rgba(28,25,23,0.04)]">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#2E6F40]/10 text-[#2E6F40] dark:text-[#4ADE80]">
                <SlidersHorizontal size={20} weight="duotone" />
              </div>
              <h3 className="mt-3.5 text-base font-semibold text-[var(--text-primary)]">
                3. In mã QR & gửi Zalo ngay
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                Tải mã QR PNG/SVG sắc nét dán tại bàn, hoặc copy link gửi khách
                qua Zalo chỉ với 1 chạm.
              </p>
            </div>
          </div>
        </section>
      </main>

      <FloatingNav />
    </div>
  );
}
