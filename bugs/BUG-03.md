# BUG-03 — [HW04][FR-03] `[SV tự điền tiêu đề lỗi — PHÁT HIỆN MỚI Ở HW04 WEB UI]`

## Thông tin dữ kiện (từ lượt chạy chính thức)
- **Feature:** `FR-03` — Quên mật khẩu & Đặt lại mật khẩu (2 bước)
- **Test Case liên quan:** `FR03-BV-TC03` (`Abcdef1!`, 8 ký tự), `FR03-BV-TC06` (`Aa1!...`, 128 ký tự), `FR03-EP-TC02` (`NewPass123!`)
- **Trình duyệt tái hiện:** Chromium, Firefox, WebKit — 3/3 trình duyệt đều Fail giống nhau
- **Đối chiếu HW02:** **Lỗi MỚI phát hiện qua Web UI Automation ở HW04** *(ở HW02 test API nên `BV-TC03`, `BV-TC06` đều Pass)*
- **Bằng chứng ảnh chụp:** `bugs/evidence/FR03/FR03-BV-TC03.png`
- **Assertion Fail & Quan sát thực tế:**
  - `Error: POST /api/reset-password phải được gửi cho mật khẩu hợp lệ`
  - Annotation: `POST /api/reset-password=KHÔNG gửi (bị chặn ở client) | alert="Mật khẩu quá yếu! Phải dài tối thiểu 8 ký tự, gồm chữ hoa, chữ thường, số và KÝ TỰ ĐẶC BIỆT." | URL=http://localhost:5173/forgot-password`
- **GitHub Issue:** _Chờ tạo sau khi SV điền nội dung_

## Phân loại (SV tự điền 🔒)
- **Severity:** `[SV tự điền]`
- **Priority:** `[SV tự điền]`

## Các bước tái hiện (SV tự điền 🔒)
1. `[SV tự điền]`

## Kết quả mong đợi theo đặc tả (SV tự điền 🔒)
- `[SV tự điền — tham chiếu README.md FR-01 dòng 34 & FR-03 dòng 58]`

## Kết quả thực tế (SV tự điền 🔒)
- `[SV tự điền]`

## Phân tích nguyên nhân gốc (SV tự điền 🔒)
- `[SV tự điền — đối chiếu frontend-web/src/pages/ForgotPassword.jsx dòng 26]`
