# Kết quả chạy đa trình duyệt — FR08 (Thanh toán (Checkout – Web User))

| Trình duyệt | Thư mục HTML Report | Định danh `Run by` |
|---|---|---|
| `chromium` | `reports/FR08_chromium_20261212T214258` | `23120199 · 2026-12-12T21:42:58+07:00` |
| `firefox` | `reports/FR08_firefox_20261212T214345` | `23120199 · 2026-12-12T21:43:45+07:00` |
| `webkit` | `reports/FR08_webkit_20261212T214506` | `23120199 · 2026-12-12T21:45:06+07:00` |

## Bảng kết quả từng Test Case

| TC ID | Loại | Nguồn | HW02 | `chromium` | `firefox` | `webkit` |
|---|---|---|---|---|---|---|
| `FR08-EP-TC22` | Positive | HW02 | Fail | Fail | Fail | Fail |
| `FR08-EP-TC23` | Positive | HW02 | Fail | Pass | Pass | Pass |
| `FR08-EP-TC19` | Positive | HW02 | Pass | Pass | Pass | Pass |
| `FR08-EP-TC27` | Positive | HW02 | Pass | Pass | Pass | Pass |
| `FR08-EP-TC24` | Positive | HW02 | Fail | Fail | Fail | Fail |
| `FR08-EP-TC30` | Positive | HW02 | Fail | Fail | Fail | Fail |
| `FR08-EP-TC31` | Positive | HW02 | Fail | Fail | Fail | Fail |
| `FR08-EP-TC03` | Negative | HW02 | Pass | Pass | Pass | Pass |
| `FR08-EP-TC21` | Negative | HW02 | Fail | Fail | Fail | Fail |
| `FR08-EP-TC06` | Negative | HW02 | Fail | Fail | Fail | Fail |
| `FR08-EP-TC14` | Negative | HW02 | Fail | Fail | Fail | Fail |
| `FR08-EP-TC17` | Negative | HW02 | Fail | Fail | Fail | Fail |
| `FR08-EP-TC20` | Negative | HW02 | Fail | Fail | Fail | Fail |
| `FR08-BV-TC01` | Boundary | HW02 | Fail | Fail | Fail | Fail |
| `FR08-SR-TC01` | Edge | HW02 | Fail | Fail | Fail | Fail |

## Tổng hợp theo trình duyệt

| Trạng thái | `chromium` | `firefox` | `webkit` |
|---|---:|---:|---:|
| **Pass** | 4 | 4 | 4 |
| **Fail** | 11 | 11 | 11 |
| **Blocked** | 0 | 0 | 0 |
| **Not run** | 0 | 0 | 0 |

---

## So sánh với HW02 & Lý giải chênh lệch

| Nhóm TC | Kết quả HW02 | Kết quả HW04 (Web UI SPA — 3 trình duyệt) | Lý giải kỹ thuật & Phân loại |
|---|---|---|---|
| 14 / 15 TC còn lại (`3 Pass` / `11 Fail`) | `3 Pass` / `11 Fail` | `3 Pass` / `11 Fail` *(khớp 100% trên Chromium, Firefox, WebKit)* | 3 ca đối chứng Pass (`EP-TC19` phân lập giỏ/đơn 2 user, `EP-TC27` vị trí lỗi trên nút submit, `EP-TC03` đăng xuất bấm đặt hàng bị chặn `401`) và 11 ca Fail tái hiện chính xác toàn bộ 4 lỗi Web UI + Backend của `FR-08` (`BUG-08`..`BUG-11`, tương ứng HW02 `BUG-004`, `BUG-005`, `BUG-006`, `BUG-008`). |
| `FR08-EP-TC23` (UI hiển thị đầy đủ danh sách sản phẩm đặt mua) | **Fail** (`BUG-008`) | **Pass** *(3/3 trình duyệt)* | `expected_hw02` của `EP-TC23` yêu cầu *"Hiển thị đủ tên, số lượng, thành tiền của các sản phẩm khớp giỏ hàng"*. Ở HW04, khi điều hướng đúng chuẩn SPA (`/` → `"Thêm vào giỏ"` → Header `"Giỏ hàng"` → `"Tiến hành thanh toán"`) để bảo toàn `CartContext` trong bộ nhớ React, `Checkout.jsx` (dòng 84–88) hiển thị đầy đủ 2 dòng `<li>` khớp tên sản phẩm, `x 1`, thành tiền từng món và dòng `"Tổng thanh toán: 58,000,000 ₫"`. Các lỗi về ô `<input>` cho sửa tổng tiền và số thô `(VND)` đã được tách riêng và bắt chính xác ở `FR08-EP-TC24` và `FR08-EP-TC30`. |
