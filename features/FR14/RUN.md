# Nhật ký Thực thi — `FR-14` (Quản lý Danh mục – Web Admin)

## Lượt thử 1 (Trial Run — Bước 4/7, bản AI gốc commit `81e210e`)

- **Thời điểm:** `2026-12-12T20:29:44+07:00` → `2026-12-12T20:32:30+07:00`
- **Thư mục nháp (không nộp):** `tests/_demo/trial_fr14/`
- **Kết quả tổng hợp (nhất quán 100% trên cả 3 trình duyệt, 0 Blocked):**

| Trình duyệt | Thư mục thử | Pass | Fail | Blocked | Thời gian test |
|---|---|---:|---:|---:|---:|
| `chromium` | `FR14_chromium_20261212T202944` | 6 | 9 | 0 | 24.3s |
| `firefox` | `FR14_firefox_20261212T203026` | 6 | 9 | 0 | 65.9s |
| `webkit` | `FR14_webkit_20261212T203154` | 6 | 9 | 0 | 28.7s |

### Chi tiết dữ kiện từng Test Case (Lượt thử 1)

| TC ID | Chromium | Firefox | WebKit | Quan sát thực tế & Assertion đầu tiên |
|---|---|---|---|---|
| `FR14-EP-TC29` | **Pass** | **Pass** | **Pass** | `POST=200, DELETE=200 \| UI_rows=3 \| DB_rows=3` |
| `FR14-EP-TC33` | **Pass** | **Pass** | **Pass** | `addBg=rgb(37, 99, 235)` (xanh), `delBg=rgb(239, 68, 68)` (đỏ) |
| `FR14-EP-TC18` | **Pass** | **Pass** | **Pass** | `POST=200 \| renderedImgTags=0 \| dialog="(none)"` (chuỗi XSS hiển thị dạng text) |
| `FR14-SR-TC02` | **Pass** | **Pass** | **Pass** | `POST=200 \| inputLen=35, savedLen=35` (Unicode + Emoji khớp 100%) |
| `FR14-EP-TC30` | Fail | Fail | Fail | `requiredAsteriskLabels=0` — Form thiếu `<label>` kèm dấu `*` |
| `FR14-EP-TC31` | Fail | Fail | Fail | `POST=200 \| UI_rows=4 \| DB_rows=4` — Cho phép thêm danh mục tên rỗng `""` |
| `FR14-EP-TC13` | Fail | Fail | Fail | `POST=200 \| UI_rows=4 \| DB_rows=4` — Cho phép thêm tên toàn khoảng trắng |
| `FR14-EP-TC17` | Fail | Fail | Fail | `POST=200 \| UI_rows=4 \| DB_rows=4` — Cho phép tạo trùng tên `"Điện thoại"` |
| `FR14-EP-TC23` | Fail | Fail | Fail | `DELETE=200 \| UI_rows=2 \| DB_rows=2` — Xóa được danh mục `#1` đang có sản phẩm tham chiếu |
| `FR14-EP-TC28` | Fail | Fail | Fail | `categoryTabAccessibleByRegularUser=true` — Token `role="user"` mở được Quản lý Danh mục |
| `FR14-BV-TC01` | **Pass** | **Pass** | **Pass** | `POST=200 \| inputLen=1, savedLen=1` |
| `FR14-BV-TC04` | **Pass** | **Pass** | **Pass** | `POST=200 \| inputLen=255, savedLen=255` |
| `FR14-BV-TC05` | Fail | Fail | Fail | `POST=200 \| UI_rows=4 \| DB_rows=4` — Chấp nhận tên 256 ký tự (Câu hỏi mở Q1/Q8) |
| `FR14-OB-TC01` | Fail | Fail | Fail | `UI_rows=0 \| DB_rows=0 \| emptyStateGraphics=0` — Thiếu Empty State khi bảng trống |
| `FR14-SR-TC01` | Fail | Fail | Fail | `POST=200 \| UI_rows=4 \| DB_rows=4` — Không `trim()` và không chặn trùng tên khác hoa/thường |

> **Trạng thái:** Chờ sinh viên tự rà soát ở **Bước 5/7 (Human Review)** trước khi lập `features/FR14/review_sv.md`.

## Lượt chạy chính thức (Official Runs — Bước 6/7, sau commit `5/7a` `42d03ce`)

- **Thực thi bởi:** Sinh viên trực tiếp trên máy cá nhân (`Run by: 23120199`).
- **Kết quả chính thức (nhất quán 100% trên cả 3 trình duyệt, 0 Blocked):**

| Trình duyệt | Thư mục HTML Report chính thức | Định danh `Run by` | Pass | Fail | Blocked | Thời gian | Dung lượng |
|---|---|---|---:|---:|---:|---:|---:|
| `chromium` | `reports/FR14_chromium_20261212T204241/` | `23120199 · 2026-12-12T20:42:41+07:00` | 6 | 9 | 0 | 23.6s | 1.62 MB |
| `firefox` | `reports/FR14_firefox_20261212T204322/` | `23120199 · 2026-12-12T20:43:22+07:00` | 6 | 9 | 0 | 71.5s | 1.65 MB |
| `webkit` | `reports/FR14_webkit_20261212T204500/` | `23120199 · 2026-12-12T20:45:00+07:00` | 6 | 9 | 0 | 47.3s | 3.17 MB |
