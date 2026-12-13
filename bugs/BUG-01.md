# BUG-01 — [HW04][FR-03] Mã OTP đặt lại mật khẩu chỉ có 4 chữ số thay vì 6 chữ số

## Thông tin chung
- **Feature:** `FR-03` — Quên mật khẩu & Đặt lại mật khẩu (2 bước)
- **Test Case liên quan (bug chính):** `FR03-EP-TC01`
- **Đồng phát hiện qua `expect.soft`:** `FR03-EP-TC02` (bug chính: `BUG-02`)
- **Mức độ nghiêm trọng (Severity):** Major (High)
- **Mức độ ưu tiên (Priority):** High
- **Thành phần:** API `POST /api/forgot-password` và trang `/forgot-password`
- **Môi trường tái hiện (HW04):** Windows 11, Playwright 1.66.0 — tái hiện 3/3 trình duyệt:
  - Chromium (`reports/FR03_chromium_20261212T194811/`)
  - Firefox (`reports/FR03_firefox_20261212T194843/`)
  - WebKit (`reports/FR03_webkit_20261212T195004/`)
- **Yêu cầu liên quan:** `README.md` FR-03 (dòng 51): OTP gồm 6 chữ số; SEC-07 (dòng 284): OTP tối thiểu 6 chữ số
- **Đối chiếu HW02:** Hồi quy từ `BUG-001` (nội dung kế thừa từ báo cáo HW02 của sinh viên `23120199`)

## Các bước tái hiện
1. Mở trang `http://localhost:5173/forgot-password`.
2. Nhập email tài khoản đã đăng ký, bấm **"Lấy mã OTP"**.
3. Xem mã OTP hiển thị trên banner xanh và nhãn ô nhập ở Bước 2.

## Kết quả mong đợi (theo đặc tả)
Hệ thống trả HTTP 200 và `resetToken` là chuỗi đúng **6 chữ số** (khớp `^\d{6}$`).

## Kết quả thực tế
HTTP 200 nhưng `resetToken` chỉ có **4 chữ số** (các lượt chạy chính thức trên Chromium/Firefox/WebKit lần lượt nhận `"5806"`, `"9941"`, `"1458"`). Trên giao diện, banner hiện `"Mã OTP của bạn là: <4 số>"` và nhãn ô nhập ghi cứng `"Mã OTP (4 số)"`.

## Nguyên nhân gốc
`backend/server.js` dòng 76:
```javascript
const resetToken = Math.floor(1000 + Math.random() * 9000).toString();
```
Công thức này chỉ sinh số từ `1000` đến `9999` nên OTP luôn có 4 chữ số. Nhãn `"Mã OTP (4 số)"` cũng được viết cứng ở `frontend-web/src/pages/ForgotPassword.jsx` dòng 69.

## Bằng chứng ảnh chụp (Playwright)
![BUG-01 — OTP chỉ có 4 chữ số trên Web UI](https://github.com/HuynhDucThinh/Software-Testing-HW04/blob/main/bugs/evidence/FR03/FR03-EP-TC01.png?raw=true)

*(Tệp ảnh local: `bugs/evidence/FR03/FR03-EP-TC01.png`)*
