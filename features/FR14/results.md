# Kết quả chạy đa trình duyệt — FR14 (Quản lý Danh mục (Category CRUD – Web Admin))

| Trình duyệt | Thư mục HTML Report | Định danh `Run by` |
|---|---|---|
| `chromium` | `reports/FR14_chromium_20261212T204241` | `23120199 · 2026-12-12T20:42:41+07:00` |
| `firefox` | `reports/FR14_firefox_20261212T204322` | `23120199 · 2026-12-12T20:43:22+07:00` |
| `webkit` | `reports/FR14_webkit_20261212T204500` | `23120199 · 2026-12-12T20:45:00+07:00` |

## Bảng kết quả từng Test Case

| TC ID | Loại | Nguồn | HW02 | `chromium` | `firefox` | `webkit` |
|---|---|---|---|---|---|---|
| `FR14-EP-TC29` | Positive | HW02 | Pass | Pass | Pass | Pass |
| `FR14-EP-TC33` | Positive | HW02 | Pass | Pass | Pass | Pass |
| `FR14-EP-TC18` | Positive | HW02 | Pass | Pass | Pass | Pass |
| `FR14-SR-TC02` | Positive | HW02 | Pass | Pass | Pass | Pass |
| `FR14-EP-TC30` | Positive | HW02 | Fail | Fail | Fail | Fail |
| `FR14-EP-TC31` | Negative | HW02 | Fail | Fail | Fail | Fail |
| `FR14-EP-TC13` | Negative | HW02 | Fail | Fail | Fail | Fail |
| `FR14-EP-TC17` | Negative | HW02 | Fail | Fail | Fail | Fail |
| `FR14-EP-TC23` | Negative | HW02 | Fail | Fail | Fail | Fail |
| `FR14-EP-TC28` | Negative | HW02 | Fail | Fail | Fail | Fail |
| `FR14-BV-TC01` | Boundary | HW02 | Pass | Pass | Pass | Pass |
| `FR14-BV-TC04` | Boundary | HW02 | Pass | Pass | Pass | Pass |
| `FR14-BV-TC05` | Boundary | HW02 | Fail | Fail | Fail | Fail |
| `FR14-OB-TC01` | Boundary | HW02 | Fail | Fail | Fail | Fail |
| `FR14-SR-TC01` | Edge | HW02 | Fail | Fail | Fail | Fail |

## Tổng hợp theo trình duyệt

| Trạng thái | `chromium` | `firefox` | `webkit` |
|---|---:|---:|---:|
| **Pass** | 6 | 6 | 6 |
| **Fail** | 9 | 9 | 9 |
| **Blocked** | 0 | 0 | 0 |
| **Not run** | 0 | 0 | 0 |

---

## So sánh với HW02 & Ghi chú Câu hỏi mở

| Nhóm TC | Kết quả HW02 | Kết quả HW04 (Web Admin UI — 3 trình duyệt) | Lý giải kỹ thuật & Phân loại |
|---|---|---|---|
| Toàn bộ 15 TC đã chọn (`6 Pass` / `9 Fail`) | `6 Pass` / `9 Fail` | `6 Pass` / `9 Fail` *(khớp 100% trên Chromium, Firefox, WebKit)* | Kết quả tự động hóa giao diện Web Admin ở HW04 khớp tuyệt đối 15/15 TC với baseline HW02: 6 ca đối chứng Pass (luồng Thêm–Xem–Xóa, màu nút xanh/đỏ, chống XSS React escape, Unicode/Emoji, biên `1` và `255` ký tự) và 8 ca Fail tái hiện trực tiếp 4 lỗi hệ thống (`BUG-04`..`BUG-07`, tương ứng HW02 `BUG-009`, `BUG-010`, `BUG-011`, `BUG-013`). |
| `FR14-BV-TC05` (Tên danh mục dài `256` ký tự `'A'×256`) | **Fail** *(Q1/Q8)* | **Fail** *(3/3 trình duyệt)* | **Câu hỏi mở (`Q1/Q8` — không lập Bug Report):** Đặc tả `FR-14` (`README.md` dòng 186–190) chỉ quy định *"Tên danh mục là bắt buộc, không được để trống"* mà không nêu cận trên độ dài tối đa (`255` ký tự là giả định kế thừa từ `FR-15` dòng 195). Do đó ca vượt biên `256` ký tự chỉ ghi nhận là câu hỏi mở cần xác nhận đặc tả, không tính vào danh sách Bug chính thức. |
