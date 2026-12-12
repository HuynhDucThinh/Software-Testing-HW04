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

## Lượt thử 2 (sau 6 commit sửa `5/7a`–`5/7f`, chỉ chạy Chromium)

- **Thời điểm:** `2026-12-12T19:42:24+07:00` · thư mục nháp `tests/_demo/trial2_fr03/` (không nộp)
- **Kết quả:** 6 Pass / 9 Fail / 0 Blocked (Lượt thử 1: 2 Pass / 13 Fail).
- **Lỗi `strict mode violation` đã hết.** 9 TC trước đó gãy ở đầu Bước 2 nay chạy tới oracle.

| TC | Kết quả | Dữ kiện quan sát |
|---|---|---|
| EP-TC09 | Pass | `POST /api/reset-password` đã gửi, alert "Mã OTP không đúng hoặc có lỗi xảy ra." (OTP sai thực sự được backend kiểm) |
| EP-TC16, BV-TC02 | Pass | Không gửi `POST /api/reset-password`; alert "Mật khẩu quá yếu!" do form chặn ở client |
| EP-TC02, BV-TC03, BV-TC06 | Fail | Mật khẩu đúng đặc tả cũng bị form chặn ở client ("Mật khẩu quá yếu!"), không gửi API |
| EP-TC01 | Fail | OTP hiển thị 4 chữ số (mong đợi 6) |
| EP-TC22, EP-TC31 | Fail | Form Bước 2 không có ô Xác nhận mật khẩu |
| EP-TC29 | Fail | Không có chỉ báo Bước 1/2, 2/2 và không có nút Quay lại đăng nhập trong khung form |
| EP-TC30 | Fail | Ô Email `type="text"` (không phải `email`) nên request vẫn được gửi (mục 8 của review) |
| SR-TC04 | Fail | Email viết hoa trả 404 (HW02 Q6: câu hỏi mở, không lập bug) |

**Còn chờ lâu:** EP-TC30, BV-TC03, BV-TC06 vẫn mất ≈ 5.4s do assertion `toHaveAttribute` / `toHaveURL` dùng timeout mặc định 5s (chưa nằm trong phạm vi 5/7d).

## Lượt chạy chính thức (Official Runs — Bước 6/7, sau commit `5/7g` `19ecc94`)

- **Thực thi bởi:** Sinh viên trực tiếp trên máy cá nhân (`Run by: 23120199`).
- **Kết quả chính thức (nhất quán 100% trên cả 3 trình duyệt, 0 Blocked):**

| Trình duyệt | Thư mục HTML Report chính thức | Định danh `Run by` | Pass | Fail | Blocked | Thời gian | Dung lượng |
|---|---|---|---:|---:|---:|---:|---:|
| `chromium` | `reports/FR03_chromium_20261212T194811/` | `23120199 · 2026-12-12T19:48:11+07:00` | 6 | 9 | 0 | 18.3s | 1.54 MB |
| `firefox` | `reports/FR03_firefox_20261212T194843/` | `23120199 · 2026-12-12T19:48:43+07:00` | 6 | 9 | 0 | 60.7s | 1.57 MB |
| `webkit` | `reports/FR03_webkit_20261212T195004/` | `23120199 · 2026-12-12T19:50:04+07:00` | 6 | 9 | 0 | 24.9s | 2.79 MB |
