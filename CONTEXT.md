# CONTEXT.md — Cấu hình & Quyết định dự án HW04 Automation Testing

**Sinh viên:** Huỳnh Đức Thịnh — **MSSV:** `23120199` (Thành viên 3 / Member 3)  
**Bài tập:** `HW04-AI` — Automation Testing (Web Frontend)  
**Bloom-AI Level:** `G9.2 (Apply)`, `G9.3 (Analyse)`, `G9.4 (Collaborate)`

---

## 1. Phạm vi 3 tính năng Web (Kế thừa từ HW02, bỏ Pool D)

| Pool | Mã tính năng | Tên tính năng | Cổng giao diện | Tài sản đối chiếu từ HW02 (`23120199_HW02_AI_DomainTesting_100`) |
|---|---|---|---|---|
| **Pool A** | **FR-03** | Quên mật khẩu & Đặt lại mật khẩu (2 bước) | Web `:5173` (`/forgot-password`) | 45 TC (24 Pass / 20 Fail / 1 Blocked), `BUG-001`…`BUG-003` |
| **Pool B** | **FR-08** | Thanh toán (Checkout) | Web `:5173` (`/checkout`) | 43 TC (5 Pass / 38 Fail), `BUG-004`…`BUG-008` |
| **Pool C** | **FR-14** | Quản lý Danh mục (Category CRUD – Web Admin) | Admin `:5174` | 50 TC (20 Pass / 30 Fail), `BUG-009`…`BUG-013` |

---

## 2. Bảng quyết định dự án (`D1`–`D7`)

| Mã | Hạng mục | Quyết định đã chốt |
|---|---|---|
| **D1** | Deadline Moodle | Theo lịch cá nhân trên Moodle (chừa ≥ 1 ngày đệm cho xuất PDF, upload video YouTube và kiểm tra dung lượng `.zip ≤ 20 MB`). |
| **D2** | Repository Public nộp bài | `https://github.com/HuynhDucThinh/Software-Testing-HW04.git` (nhánh `main`, chế độ **Public**; thư mục `docs/` được chặn trong `.gitignore`). |
| **D3** | Nơi tạo GitHub Issues | Tạo trực tiếp trên tab **Issues** của repo `HuynhDucThinh/Software-Testing-HW04` với tiền tố `[HW04][FR-xx]` và ảnh screenshot đính kèm trực tiếp vào từng issue. |
| **D4** | Bộ 3 trình duyệt (Multi-browser) | **Chromium (`160.0.8195.19`) / Firefox (`162.0`) / WebKit (`27.2`)** — đã chạy smoke test thành công cả 3 engine độc lập (Blink / Gecko / WebKit) trên Windows mà không bị chặn. *(Dự phòng có sẵn trên máy: Chrome `158.0.8127.108`, Edge `158.0.4370.61`)*. |
| **D5** | Ngôn ngữ & Framework | **Playwright `1.66.0`** (`@playwright/test`) + **TypeScript** (`*.spec.ts`), Node `v25.0.0`, Python `3.13.6`. |
| **D6** | Reporter & Định danh | **Playwright HTML Reporter** (hiển thị `Run by: 23120199 · <ISO timestamp>` ở cả `title` và `metadata`) + **JSON Reporter** (`results.json` đặt cùng thư mục report để script tự động gộp kết quả). |
| **D7** | Công cụ AI & Lưu vết Audit | **Google Antigravity IDE** (ghi rõ model từng phiên/lượt trong AI Audit Report). Danh sách session transcript lưu tại `appendix/ai_sessions.json`. |

---

## 3. Thông tin kỹ thuật SUT EShop (`../eshop-sut`)

### 3.1 Cổng dịch vụ & Lệnh khởi động
- **Đường dẫn SUT local:** `D:\KCPM\eshop-sut` (nằm ngoài repo HW04, không chép mã SUT vào repo nộp bài).
- **Backend API (`:3000`):** `cd ../eshop-sut/backend` → chạy `node server.js` với biến môi trường `JWT_SECRET`.
- **Frontend Web (`:5173`):** `cd ../eshop-sut/frontend-web` → chạy `npm run dev` (Vite proxy `/api` → `http://localhost:3000`).
- **Frontend Admin (`:5174`):** `cd ../eshop-sut/frontend-admin` → chạy `npm run dev` (Vite proxy `/api` → `http://localhost:3000`).

### 3.2 Dữ liệu Seed thật từ `backend/database.js`
- **Tài khoản Admin:** `admin@eshop.com` / `Admin123!` (`role: 'admin'`) — *(lưu ý: `setup_guide.md` ghi `admin123` là lệch với code seed)*.
- **Tài khoản User:** `test@eshop.com` / `Test1234!` (`role: 'user'`).
- **Danh mục seed (3):** `1: Điện thoại`, `2: Laptop`, `3: Phụ kiện`.
- **Sản phẩm seed (5):**
  1. `iPhone 15 Pro Max` — `30000000` (cat `1`)
  2. `Samsung Galaxy S24 Ultra` — `28000000` (cat `1`)
  3. `MacBook Pro M3` — `45000000` (cat `2`)
  4. `Tai nghe AirPods Pro 2` — `6000000` (cat `3`)
  5. `Bàn phím cơ Keychron Q1` — `4000000` (cat `3`)
- **Coupon seed (4):** `SAVE10`, `BIGBUY`, `VIP100`, `EXPIRED`.

### 3.3 Đặc điểm vận hành quan trọng của bản SUT tại `../eshop-sut` (đã đối chiếu với commit gốc `85af3ba`)
Trong `../eshop-sut`, commit `48ac115` (*Add Docker Compose deployment for EShop*, dùng xuyên suốt từ HW02) giữ nguyên 100% logic nghiệp vụ nhưng có **3 điểm hạ tầng bắt buộc lưu ý khi viết fixture**:
1. **`JWT_SECRET` bắt buộc:** `backend/server.js` kiểm tra `process.env.JWT_SECRET` khi khởi động (thiếu sẽ throw `Missing JWT_SECRET environment variable`). Khi khởi chạy backend cho test, luôn truyền `JWT_SECRET=supersecretjwtkeyforhw04testing12345`.
2. **Cơ chế Reset SQLite DB:** `backend/database.js` hỗ trợ `process.env.DB_PATH` (mặc định `backend/database.sqlite`) và **chỉ gọi `initDatabase()` khi bảng `users` chưa tồn tại** (khác với commit `85af3ba` luôn drop bảng mỗi lần khởi động). Do đó, helper `resetDb()` phải **xóa file SQLite (`database.sqlite` hoặc file `DB_PATH` riêng) trước khi khởi động lại `node server.js`** để đảm bảo CSDL luôn về đúng trạng thái seed sạch.
3. **Giỏ hàng Web là React State:** Ở `frontend-web`, giỏ hàng của khách đang xem nằm trong React Context; khi tự động hóa `FR-08`, phải điều hướng qua thanh điều hướng SPA (navbar link), **không** dùng `page.goto()` hoặc `page.reload()` sau khi thêm giỏ hàng vì sẽ làm mất state giỏ trên trình duyệt.

---

## 4. Quy ước Commit & Tiến độ

- Chỉ các commit có thay đổi file test script (`tests/*.spec.ts`) mới được tính vào yêu cầu **≥ 8 commits** của đề bài (§12).
- Quy ước đặt commit message cho từng feature:
  - `HW04[<FR>] 1/7: chon TC va tao data JSON`
  - `HW04[<FR>] 2/7: page object va fixture`
  - `HW04[<FR>] 3/7: sinh spec data-driven` *(tính commit spec)*
  - `HW04[<FR>] 5/7a - sua: <mô tả lỗi sửa 1>` *(tính commit spec)*
  - `HW04[<FR>] 5/7b - sua: <mô tả lỗi sửa 2>` *(tính commit spec)*
  - `HW04[<FR>] 6/7: luot chay chinh thuc 3 trinh duyet va gop ket qua`
