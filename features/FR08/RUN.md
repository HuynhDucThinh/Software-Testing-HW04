# Nhật ký Thực thi — `FR-08` (Thanh toán – Checkout Web User)

## Lượt thử 1 (Trial Run — Bước 4/7, bản AI gốc commit `1a90ea3`)

- **Thời điểm:** `2026-12-12T21:22:48+07:00` → `2026-12-12T21:27:37+07:00`
- **Thư mục nháp (không nộp):** `tests/_demo/trial_fr08/`
- **Kết quả tổng hợp (0 Blocked trên cả 3 trình duyệt; phát hiện 1 ca lệch kết quả giữa các trình duyệt ở `FR08-EP-TC20`):**

| Trình duyệt | Thư mục thử | Pass | Fail | Blocked | Thời gian test |
|---|---|---:|---:|---:|---:|
| `chromium` | `FR08_chromium_20261212T212248` | 5 | 10 | 0 | 30.8s |
| `firefox` | `FR08_firefox_20261212T212353` | 4 | 11 | 0 | 92.1s |
| `webkit` | `FR08_webkit_20261212T212621` | 5 | 10 | 0 | 49.1s |

### Chi tiết dữ kiện từng Test Case (Lượt thử 1)

| TC ID | Chromium | Firefox | WebKit | Quan sát thực tế & Assertion đầu tiên |
|---|---|---|---|---|
| `FR08-EP-TC22` | Fail | Fail | Fail | `API=200 \| orders=0->1 \| latest_total=58000000 \| cart_after=2_rows \| address_inputs=0` — Thiếu trường nhập `shipping_address` và giỏ hàng không bị xóa sau khi đặt |
| `FR08-EP-TC23` | **Pass** | **Pass** | **Pass** | `cart_after=2_listed_items \| latest_total=58000000` — Hiển thị đủ 2 dòng sản phẩm khớp tên, số lượng `x 1` và thành tiền |
| `FR08-EP-TC19` | **Pass** | **Pass** | **Pass** | `API=200 \| orders=0->1 (30000000) \| userB_cart_rows=1, userB_orders=0` — Phân lập đúng giỏ hàng và đơn hàng giữa User A & User B |
| `FR08-EP-TC27` | **Pass** | **Pass** | **Pass** | `error_bottom=458px <= submit_top=543px` — Thông báo lỗi nằm phía trên nút `"Xác Nhận Thanh Toán"` |
| `FR08-EP-TC24` | Fail | Fail | Fail | `total_input_count=1, is_editable=true` — Tồn tại ô `<input type="number">` cho phép gõ sửa trực tiếp tổng tiền |
| `FR08-EP-TC30` | Fail | Fail | Fail | `label="Tổng tiền thanh toán (VND):", input_value="30000000"` — Hiển thị số thô không có dấu phân cách hàng nghìn và dùng nhãn `(VND)` thay vì `₫` |
| `FR08-EP-TC31` | Fail | Fail | Fail | `submit_bg="rgb(22, 163, 74)" (R=22, G=163, B=74)` — Nút đặt hàng màu xanh lá thay vì xanh dương (`FR-21`) |
| `FR08-EP-TC03` | **Pass** | **Pass** | **Pass** | `API=401 \| orders=0->0 \| dialog="Lỗi khi thanh toán: Unauthorized"` — Đã bấm `"Thoát"` thì Backend chặn `401`, không tạo đơn |
| `FR08-EP-TC21` | Fail | Fail | Fail | `url=http://localhost:5173/checkout \| confirm_button_visible=true` — Khách chưa đăng nhập vẫn mở thẳng được form `/checkout` |
| `FR08-EP-TC06` | Fail | Fail | Fail | `API=200 \| orders=0->1 \| latest_total=0 \| cart_after=0_items` — Cho phép thanh toán giỏ rỗng `0` sản phẩm, tạo đơn `0`₫ |
| `FR08-EP-TC14` | Fail | Fail | Fail | `API=200 \| orders=0->1 \| latest_total=1 (real_total=30000000)` — Lưu đơn hàng với giá gian lận `1`₫ từ ô input UI |
| `FR08-EP-TC17` | Fail | Fail | Fail | `API=200 \| orders=0->1 \| latest_total=-1 (real_total=30000000)` — Lưu đơn hàng với tổng tiền âm `-1`₫ |
| `FR08-EP-TC20` | **Pass** *(lệch)* | **Fail** *(lệch)* | **Pass** *(lệch)* | Chromium/WebKit: `1st=200, 2nd=blocked \| cart_after=0_rows_after_1st`; Firefox: `1st=200, 2nd=200 \| orders=1->2 \| cart_after=1_rows_after_1st` |
| `FR08-BV-TC01` | Fail | Fail | Fail | `API=200 \| orders=0->1 \| latest_total=30000000 \| cart_after=1_rows` — Giỏ biên `LB=1` sản phẩm không được xóa sau khi đặt |
| `FR08-SR-TC01` | Fail | Fail | Fail | `API=200 \| orders=0->1 \| latest_total=30000000 (db_new_price=30050000)` — Backend lưu theo giá cũ của client thay vì giá CSDL mới nhất |

> **Trạng thái Lượt thử 1:** Đã rà soát và sửa 4 điểm ở Bước 5/7 (`features/FR08/review_sv.md`, commit `a47dc74`), khắc phục hoàn toàn lỗi Pass giả trên Chromium & WebKit ở `FR08-EP-TC20`.

## Lượt chạy chính thức (Official Runs — Bước 6/7, sau commit `5/7a` `a47dc74` & `5/7b` `164db11`)

- **Thực thi bởi:** Sinh viên trực tiếp trên máy cá nhân (`Run by: 23120199`).
- **Kết quả chính thức (nhất quán 100% trên cả 3 trình duyệt, 0 Blocked, bộ ảnh bằng chứng không trùng lặp):**

| Trình duyệt | Thư mục HTML Report chính thức | Định danh `Run by` | Pass | Fail | Blocked | Thời gian | Dung lượng |
|---|---|---|---:|---:|---:|---:|---:|
| `chromium` | `reports/FR08_chromium_20261213T220831/` | `23120199 · 2026-12-13T22:08:31+07:00` | 4 | 11 | 0 | 16.4s | 1.70 MB |
| `firefox` | `reports/FR08_firefox_20261213T220905/` | `23120199 · 2026-12-13T22:09:05+07:00` | 4 | 11 | 0 | 59.3s | 1.74 MB |
| `webkit` | `reports/FR08_webkit_20261213T221024/` | `23120199 · 2026-12-13T22:10:24+07:00` | 4 | 11 | 0 | 21.9s | 3.01 MB |
