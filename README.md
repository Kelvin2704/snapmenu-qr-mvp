# SnapMenu QR — Micro-SaaS MVP

Biến ảnh chụp / PDF bảng giá, menu lộn xộn thành **Trang Web Menu Mobile-First & Mã QR** trong 30 giây, giúp chủ tiệm tự cập nhật giá trong 10 giây mà không cần thuê thiết kế.

> **Nguyên tắc bảo mật:** Chỉ xử lý dữ liệu công khai (menu, bảng giá, dịch vụ). Không thu thập hay lưu trữ thông tin khách hàng, doanh thu hay dữ liệu nội bộ nhạy cảm.

---

## Tài liệu dự án
- [Bản đặc tả MVP & Kế hoạch tuần đầu tiên](docs/MVP_SPEC.md)

## Tech Stack đề xuất (Gọn nhẹ, ít bảo trì)
- **Framework:** Next.js (App Router) + Tailwind CSS
- **Database & Auth:** Supabase (Postgres + Auth)
- **AI Extraction:** Gemini Flash API (Structured JSON Output)
- **QR Code:** `qrcode` / `qrcode.react` (client-side)
- **Hosting:** Vercel
