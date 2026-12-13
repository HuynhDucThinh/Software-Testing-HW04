# BUG-02 — [HW04][FR-03] Form bước 2 thiếu ô "Xác nhận mật khẩu", thiếu chỉ báo bước và ô email sai type="email"

## Thông tin chung
- **Feature:** `FR-03` — Quên mật khẩu & Đặt lại mật khẩu (2 bước)
- **Test Case liên quan (bug chính):** `FR03-EP-TC02`, `FR03-EP-TC22`, `FR03-EP-TC29`, `FR03-EP-TC30`, `FR03-EP-TC31`
- **Mức độ nghiêm trọng (Severity):** Major (High)
- **Mức độ ưu tiên (Priority):** High
- **Thành phần:** Giao diện Web, trang `/forgot-password` (`frontend-web/src/pages/ForgotPassword.jsx`)
- **Môi trường tái hiện (HW04):** Windows 11, Playwright 1.66.0 — tái hiện 3/3 trình duyệt (Chromium, Firefox, WebKit)
- **Yêu cầu liên quan:** `README.md` FR-03 (dòng 35, 57, 59): có trường xác nhận mật khẩu và phải khớp mật khẩu mới; (dòng 52–53): có chỉ báo `"Bước 1 / 2"`, `"Bước 2 / 2"` và nút `"Quay lại đăng nhập"`; giả định `type="email"` kế thừa từ FR-02 dòng 44
- **Đối chiếu HW02:** Hồi quy từ `BUG-003` (nội dung kế thừa từ báo cáo HW02 của sinh viên `23120199`)

## Các bước tái hiện
1. Mở `http://localhost:5173/forgot-password` và quan sát Bước 1 (chỉ báo bước, nút quay lại đăng nhập, thuộc tính ô nhập Email).
2. Nhập email không đúng định dạng (`testeshop.com`) và bấm **"Lấy mã OTP"** để kiểm tra HTML5 validation.
3. Nhập email hợp lệ, bấm **"Lấy mã OTP"** và quan sát các ô nhập ở Bước 2.

## Kết quả mong đợi (theo đặc tả)
- Có chỉ báo `"Bước 1 / 2"` cùng nút `"Quay lại đăng nhập"` ở bước nhập email và `"Bước 2 / 2"` ở bước đặt lại mật khẩu.
- Ô Email có `type="email"` kích hoạt HTML5 validation chặn submit khi sai định dạng.
- Form Bước 2 có đủ 3 ô: mã OTP, mật khẩu mới và **xác nhận mật khẩu** (cả hai ô mật khẩu có `type="password"`). Nếu xác nhận không khớp thì báo lỗi và không đổi mật khẩu.

## Kết quả thực tế
- Không có chỉ báo `"Bước 1 / 2"` hay `"Bước 2 / 2"`, và trong khung form Bước 1 không có nút `"Quay lại đăng nhập"`.
- Ô Email khai báo `type="text"` nên không kích hoạt HTML5 format validation và vẫn gửi request `POST /api/forgot-password` với `testeshop.com`.
- Form Bước 2 chỉ có hai ô: `"Mã OTP (4 số)"` và `"Mật khẩu mới"`. Hoàn toàn không có ô **Xác nhận mật khẩu** trên DOM nên `FR03-EP-TC22` và `FR03-EP-TC31` đều Fail trên cả 3 trình duyệt.

## Nguyên nhân gốc
`frontend-web/src/pages/ForgotPassword.jsx`:
- Phần `step === 1` (dòng 45–61) dùng `<input type="text" ... />` và thiếu phần tử Step Indicator / nút quay lại đăng nhập.
- Phần `step === 2` (dòng 63–97) chỉ có hai thẻ `<input>` cho `resetToken` và `newPassword`; component không có state `confirmPassword` và không có bước so khớp trước khi gọi API.

## Bằng chứng ảnh chụp (Playwright)
![BUG-02 — Thiếu chỉ báo bước & nút quay lại đăng nhập](https://github.com/HuynhDucThinh/Software-Testing-HW04/blob/main/bugs/evidence/FR03/FR03-EP-TC29.png?raw=true)

![BUG-02 — Ô Email dùng type=text không chặn HTML5](https://github.com/HuynhDucThinh/Software-Testing-HW04/blob/main/bugs/evidence/FR03/FR03-EP-TC30.png?raw=true)

![BUG-02 — Form Bước 2 thiếu ô Xác nhận mật khẩu](https://github.com/HuynhDucThinh/Software-Testing-HW04/blob/main/bugs/evidence/FR03/FR03-EP-TC31.png?raw=true)
