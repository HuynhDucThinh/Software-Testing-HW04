# Nhật ký Thực thi — `FR-03` (Quên mật khẩu & Đặt lại mật khẩu)

## Lượt thử 1 (Trial Run — Bước 4/7, bản AI gốc commit `a5343f1`)

- **Thời điểm:** `2026-12-12T19:21:51+07:00` → `2026-12-12T19:25:48+07:00`
- **Thư mục nháp (không nộp):** `tests/_demo/trial_fr03/`
- **Kết quả tổng hợp (nhất quán 100% trên cả 3 trình duyệt):**

| Trình duyệt | Thư mục thử | Pass | Fail | Blocked | Ghi chú dữ kiện |
|---|---|---:|---:|---:|---|
| `chromium` | `FR03_chromium_20261212T192151` | 2 | 13 | 0 | 9/13 ca Fail dừng ngay tại `strict mode violation` của locator `fp.otpBanner` |
| `firefox` | `FR03_firefox_20261212T192246` | 2 | 13 | 0 | Kết quả giống hệt Chromium |
| `webkit` | `FR03_webkit_20261212T192440` | 2 | 13 | 0 | Kết quả giống hệt Chromium |

### Chi tiết dữ kiện từng Test Case (Lượt thử 1)

| TC ID | Chromium | Firefox | WebKit | Lỗi đầu tiên ghi nhận được |
|---|---|---|---|---|
| `FR03-EP-TC01` | Fail | Fail | Fail | `strict mode violation` trên `fp.otpBanner` (`hasText: 'Mã OTP'` khớp 2 thẻ `<div>`: banner xanh + ô input `Mã OTP (4 số)`) |
| `FR03-EP-TC02` | Fail | Fail | Fail | Thiếu Step Indicator `Bước 1 / 2` + `strict mode violation` trên `fp.otpBanner` |
| `FR03-EP-TC04` | **Pass** | **Pass** | **Pass** | — |
| `FR03-EP-TC05` | **Pass** | **Pass** | **Pass** | — |
| `FR03-EP-TC30` | Fail | Fail | Fail | Ô Email dùng `type="text"` thay vì `type="email"`, không chặn submit HTML5 |
| `FR03-EP-TC29` | Fail | Fail | Fail | Thiếu Step Indicator `Bước 1 / 2`, thiếu nút `Quay lại đăng nhập` trong form |
| `FR03-EP-TC31` | Fail | Fail | Fail | `strict mode violation` trên `fp.otpBanner` (chưa chạy tới bước kiểm tra `type="password"` của Bước 2) |
| `FR03-EP-TC22` | Fail | Fail | Fail | `strict mode violation` trên `fp.otpBanner` |
| `FR03-EP-TC09` | Fail | Fail | Fail | `strict mode violation` trên `fp.otpBanner` |
| `FR03-EP-TC10` | Fail | Fail | Fail | `strict mode violation` trên `fp.otpBanner` |
| `FR03-EP-TC16` | Fail | Fail | Fail | `strict mode violation` trên `fp.otpBanner` |
| `FR03-BV-TC02` | Fail | Fail | Fail | `strict mode violation` trên `fp.otpBanner` |
| `FR03-BV-TC03` | Fail | Fail | Fail | `strict mode violation` trên `fp.otpBanner` |
| `FR03-BV-TC06` | Fail | Fail | Fail | `strict mode violation` trên `fp.otpBanner` |
| `FR03-SR-TC04` | Fail | Fail | Fail | `POST /api/forgot-password` trả HTTP `404` khi Email viết IN HOA toàn bộ |

> **Trạng thái:** Chờ sinh viên rà soát ở **Bước 5/7 (Human Review)** và ghi nhận xét vào `features/FR03/review_sv.md`.
