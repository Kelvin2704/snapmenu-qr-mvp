# SnapMenu QR — Bản Đặc Tả MVP (1 Trang)

## 1. Bối cảnh & Bài toán
- **Khách hàng mục tiêu (Người trả tiền):** Chủ quán ăn, quán cà phê, tiệm nail/spa, gara sửa xe, xưởng dịch vụ nhỏ.
- **Nỗi đau hiện tại:**
  - Thường gửi ảnh chụp bảng giá/menu mờ, chữ nhỏ qua Zalo cho khách → khách phải zoom to nhỏ trên điện thoại, dễ rớt đơn.
  - Mỗi lần tăng giá 5k–10k hoặc thêm dịch vụ lại phải thuê thiết kế sửa file ảnh mất 200k–500k và chờ 2–3 ngày.
- **Giá trị cốt lõi:** Chụp/upload ảnh menu cũ → AI tự bóc tách thành trang web sạch đẹp + mã QR → chủ tiệm tự sửa giá bất cứ lúc nào trong 10 giây.

---

## 2. Cắt gọt phạm vi MVP

| Bắt buộc cho v1 (Giải quyết vấn đề cốt lõi) | Để sau (v2+) |
| :--- | :--- |
| Đăng nhập nhanh (Google OAuth / Magic Link) | Đặt món online / giỏ hàng / thanh toán |
| Upload 1–3 ảnh menu → AI trích xuất Danh mục, Tên món, Giá | Đa ngôn ngữ, nhiều theme phức tạp, dark mode |
| Bảng chỉnh sửa nhanh (sửa tên, sửa giá, ẩn/hiện món, thêm/xóa) | Thống kê lượt quét nâng cao, phân quyền nhân viên |
| Trang menu công khai (`/m/[slug]`) tối ưu mobile + tìm kiếm nhanh | Quản lý nhiều chi nhánh |
| Sinh mã QR (tải PNG/SVG) & nút copy link gửi Zalo | Đồng bộ POS / xuất hóa đơn |

---

## 3. Kiến trúc đơn giản (Ít bảo trì nhất)
- **Monolith Fullstack:** Next.js (App Router) + Tailwind CSS (deploy Vercel).
- **Managed Auth & DB:** Supabase (Postgres + Supabase Auth). Không cần lưu ảnh menu gốc sau khi AI đã trích xuất xong (giảm chi phí storage & tăng tính riêng tư).
- **AI Vision:** Gemini Flash API với Structured Output (`responseSchema`) để đảm bảo JSON trả về đúng định dạng danh mục + món + giá.
- **QR Generator:** Render phía client bằng thư viện `qrcode.react` / `qrcode`.

---

## 4. Luồng người dùng chính (4 bước)
1. **Đăng nhập:** Chủ tiệm vào web, đăng nhập bằng Google trong 1 chạm.
2. **Tạo Menu từ ảnh:** Chọn ảnh chụp bảng giá/menu hiện tại → hệ thống gửi sang AI trích xuất ra danh sách món & giá trong ~5 giây.
3. **Rà soát & Sửa nhanh:** Chủ tiệm chỉnh lại giá/tên món bị nhận diện sai trên giao diện bảng đơn giản → bấm **Xuất bản**.
4. **Chia sẻ:** Nhận ngay link công khai (`domain.com/m/ten-quan`) để gửi Zalo cho khách và nút tải mã QR để in dán tại quầy/bàn.

---

## 5. Schema dữ liệu tối thiểu (3 bảng Postgres)

```sql
-- 1. Cửa hàng
create table shops (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null,
  name text not null,
  slug text unique not null,
  phone text,
  created_at timestamptz default now()
);

-- 2. Danh mục món / dịch vụ
create table categories (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid references shops(id) on delete cascade not null,
  name text not null,
  sort_order int default 0
);

-- 3. Món / Dịch vụ
create table items (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references categories(id) on delete cascade not null,
  name text not null,
  price text not null, -- lưu text hoặc integer tùy format (vd: "45.000đ" hoặc "Liên hệ")
  description text,
  is_available boolean default true,
  sort_order int default 0
);
```

---

## 6. Danh sách Task Tuần Đầu Tiên (7 Ngày Ship v1)
- **Ngày 1:** Khởi tạo project Next.js + Tailwind + Supabase Auth; tạo 3 bảng DB (`shops`, `categories`, `items`) và RLS policies cơ bản.
- **Ngày 2:** Viết API `/api/extract-menu` gọi Gemini Vision (Structured JSON) và test độ chính xác với 5 ảnh menu chụp thực tế (quán ăn, spa, tiệm sửa xe).
- **Ngày 3:** Xây dựng trang Dashboard + Editor dạng bảng (CRUD danh mục/món, bật tắt `is_available`, lưu vào Supabase).
- **Ngày 4:** Xây dựng trang Public Menu `/m/[slug]` tối ưu mobile, load nhanh trên 4G, có thanh tìm kiếm & nhảy nhanh theo danh mục.
- **Ngày 5:** Tích hợp sinh mã QR + nút tải PNG/SVG + nút Copy Link gửi Zalo.
- **Ngày 6:** Deploy lên Vercel, test end-to-end trên điện thoại thật (iOS & Android).
- **Ngày 7:** Gửi cho 5 chủ tiệm (từ đợt test 48h) dùng thử và thu thập phản hồi để chốt gói thu phí 99k–199k/tháng.
