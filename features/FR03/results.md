# Kết quả chạy đa trình duyệt — FR03 (Quên mật khẩu & Đặt lại mật khẩu (2 bước))

| Trình duyệt | Thư mục HTML Report | Định danh `Run by` |
|---|---|---|
| `chromium` | `reports/FR03_chromium_20261212T194811` | `23120199 · 2026-12-12T19:48:11+07:00` |
| `firefox` | `reports/FR03_firefox_20261212T194843` | `23120199 · 2026-12-12T19:48:43+07:00` |
| `webkit` | `reports/FR03_webkit_20261212T195004` | `23120199 · 2026-12-12T19:50:04+07:00` |

## Bảng kết quả từng Test Case

| TC ID | Loại | Nguồn | HW02 | `chromium` | `firefox` | `webkit` |
|---|---|---|---|---|---|---|
| `FR03-EP-TC01` | Positive | HW02 | Fail | Fail | Fail | Fail |
| `FR03-EP-TC02` | Positive | HW02 | Fail | Fail | Fail | Fail |
| `FR03-EP-TC04` | Negative | HW02 | Pass | Pass | Pass | Pass |
| `FR03-EP-TC05` | Negative | HW02 | Pass | Pass | Pass | Pass |
| `FR03-EP-TC30` | Negative | HW02 | Fail | Fail | Fail | Fail |
| `FR03-EP-TC29` | Positive | HW02 | Fail | Fail | Fail | Fail |
| `FR03-EP-TC31` | Positive | HW02 | Fail | Fail | Fail | Fail |
| `FR03-EP-TC22` | Negative | HW02 | Fail | Fail | Fail | Fail |
| `FR03-EP-TC09` | Negative | HW02 | Pass | Pass | Pass | Pass |
| `FR03-EP-TC10` | Negative | HW02 | Pass | Pass | Pass | Pass |
| `FR03-EP-TC16` | Negative | HW02 | Fail | Pass | Pass | Pass |
| `FR03-BV-TC02` | Boundary | HW02 | Fail | Pass | Pass | Pass |
| `FR03-BV-TC03` | Boundary | HW02 | Pass | Fail | Fail | Fail |
| `FR03-BV-TC06` | Boundary | HW02 | Pass | Fail | Fail | Fail |
| `FR03-SR-TC04` | Edge | HW02 | Fail | Fail | Fail | Fail |

## Tổng hợp theo trình duyệt

| Trạng thái | `chromium` | `firefox` | `webkit` |
|---|---:|---:|---:|
| **Pass** | 6 | 6 | 6 |
| **Fail** | 9 | 9 | 9 |
| **Blocked** | 0 | 0 | 0 |
| **Not run** | 0 | 0 | 0 |

---

## So sánh với HW02 & Ghi chú Câu hỏi mở

| Nhóm TC | Kết quả HW02 (API) | Kết quả HW04 (Web UI — 3 trình duyệt) | Lý giải kỹ thuật & Phân loại |
|---|---|---|---|
| `FR03-BV-TC03` (`Abcdef1!`, 8 ký tự), `FR03-BV-TC06` (`Aa1!...`, 128 ký tự), `FR03-EP-TC02` (`NewPass123!`) | **Pass** *(riêng `EP-TC02` Fail do UI)* | **Fail** *(3/3 trình duyệt)* | **Lỗi mới phát hiện ở HW04 (`BUG-03`):** Ở HW02 gọi thẳng `POST /api/reset-password` nên mật khẩu hợp lệ đi qua; trên Web UI, `ForgotPassword.jsx` (dòng 26) dùng regex `^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*\s)[A-Za-z\d\s]{8,}$` yêu cầu khoảng trắng `\s` và cấm ký tự đặc biệt `!`, nên chặn mọi mật khẩu hợp lệ theo đặc tả (`FR-01` dòng 34, `FR-03` dòng 58) ngay ở client. |
| `FR03-EP-TC16` (thiếu chữ hoa), `FR03-BV-TC02` (7 ký tự) | **Fail** (`BUG-002`) | **Pass** *(3/3 trình duyệt)* | Trên Web UI, hàm `handleReset` chặn các mật khẩu yếu ngay phía client trước khi gửi `POST /api/reset-password`; tuy nhiên lỗ hổng thiếu kiểm tra độ mạnh mật khẩu ở Backend (`BUG-002`) vẫn tồn tại khi gọi API trực tiếp như đã chứng minh ở HW02. |
| `FR03-SR-TC04` (Email viết IN HOA ở Bước 1) | **Fail** | **Fail** *(3/3 trình duyệt)* | **Câu hỏi mở (`Q6` — không lập Bug Report):** Đặc tả `FR-03` không quy định email đăng nhập/quên mật khẩu có phân biệt chữ hoa/thường hay không; hệ thống hiện trả `404` khi email viết hoa khác lúc đăng ký nên chỉ ghi nhận câu hỏi mở cần xác nhận với PO/BA. |
