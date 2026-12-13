# BUG-03 — [HW04][FR-03] Regex kiểm tra mật khẩu không chấp nhận mật khẩu hợp lệ

## Thông tin chung
- **Feature:** `FR-03` — Quên mật khẩu & Đặt lại mật khẩu (2 bước)
- **Test Case liên quan (bug chính):** `FR03-BV-TC03`, `FR03-BV-TC04`, `FR03-BV-TC05`, `FR03-BV-TC06`
- **Đồng phát hiện qua `expect.soft`:** `FR03-EP-TC02` (bug chính: `BUG-02`)
- **Mức độ nghiêm trọng (Severity):** `Major (High)`
- **Mức độ ưu tiên (Priority):** `High`
- **Thành phần:** Giao diện Web, trang `/forgot-password` (`frontend-web/src/pages/ForgotPassword.jsx`)
- **Môi trường tái hiện (HW04):** Windows 11, Playwright 1.66.0:
  - Chromium: `reports/FR03_chromium_20261212T194811/`
  - Firefox: `reports/FR03_firefox_20261212T194843/`
  - WebKit: `reports/FR03_webkit_20261212T195004/`
- **Yêu cầu liên quan:** `README.md` FR-01 (dòng 34) và FR-03 (dòng 58): Mật khẩu mới phải có tối thiểu 8 ký tự, bao gồm chữ hoa, chữ thường, chữ số và ký tự đặc biệt.
- **Đối chiếu HW02:** Đây là lỗi mới được phát hiện ở HW04 thông qua Web UI Automation. Trong HW02, kiểm thử trực tiếp tầng API (`POST /api/reset-password`) nên `BV-TC03` và `BV-TC06` đều Pass.

## Các bước tái hiện
1. Truy cập trang `http://localhost:5173/forgot-password`.
2. Tại Bước 1, nhập email của tài khoản đã đăng ký, nhấn **"Lấy mã OTP"** để chuyển sang Bước 2. Lấy mã OTP được hiển thị trên banner.
3. Tại Bước 2, nhập mã OTP hợp lệ và mật khẩu mới đáp ứng đặc tả, ví dụ:
   - `Abcdef1!` (8 ký tự).
   - `NewPass123!`.
   - Chuỗi mật khẩu hợp lệ có độ dài 128 ký tự (`Aa1!...`).
4. Nhấn **"Đổi mật khẩu"** và quan sát thông báo trên giao diện cũng như request `POST /api/reset-password` trong Network.

## Kết quả mong đợi (theo đặc tả)
- Giao diện phải chấp nhận mật khẩu có tối thiểu 8 ký tự, bao gồm chữ hoa, chữ thường, chữ số và ít nhất một ký tự đặc biệt.
- Hệ thống gửi request `POST /api/reset-password` đến Backend và nhận phản hồi HTTP 200 khi thông tin hợp lệ.
- Hiển thị thông báo đổi mật khẩu thành công và chuyển người dùng về trang `/login`.
- Người dùng có thể đăng nhập bằng mật khẩu mới vừa thiết lập.

## Kết quả thực tế
- Trên cả 3 trình duyệt Chromium, Firefox và WebKit, hệ thống đều từ chối các mật khẩu hợp lệ với thông báo:

  `Mật khẩu quá yếu! Phải dài tối thiểu 8 ký tự, gồm chữ hoa, chữ thường, số và KÝ TỰ ĐẶC BIỆT.`

- Request `POST /api/reset-password` không được gửi đi do mật khẩu bị chặn ngay tại bước kiểm tra phía Client.
- URL vẫn giữ nguyên tại `http://localhost:5173/forgot-password`.
- Người dùng không thể hoàn tất thao tác đặt lại mật khẩu mặc dù mật khẩu đã đáp ứng đầy đủ yêu cầu đặc tả.

**Assertion Fail:**
`Error: POST /api/reset-password phải được gửi cho mật khẩu hợp lệ`

**Quan sát thực tế:**
`POST /api/reset-password=KHÔNG gửi (bị chặn ở client) | alert="Mật khẩu quá yếu! Phải dài tối thiểu 8 ký tự, gồm chữ hoa, chữ thường, số và KÝ TỰ ĐẶC BIỆT." | URL=http://localhost:5173/forgot-password`

## Nguyên nhân gốc
- Tại file `frontend-web/src/pages/ForgotPassword.jsx`, dòng 26, biểu thức Regex kiểm tra mật khẩu được khai báo như sau:

  ```javascript
  const flawedStrongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*\s)[A-Za-z\d\s]{8,}$/;
  ```

- Biểu thức Regex trên có hai vấn đề không phù hợp với đặc tả:
  1. **Bắt buộc khoảng trắng:** Điều kiện `(?=.*\s)` yêu cầu mật khẩu phải chứa ít nhất một khoảng trắng, trong khi đặc tả không yêu cầu điều này.
  2. **Không cho phép ký tự đặc biệt:** Nhóm ký tự `[A-Za-z\d\s]` chỉ chấp nhận chữ cái, chữ số và khoảng trắng, không bao gồm các ký tự đặc biệt như `!`, `@`, `#`...

- Vì vậy, những mật khẩu hợp lệ như `Abcdef1!` hoặc `NewPass123!` đều bị Regex từ chối ngay tại Frontend. Request đặt lại mật khẩu không được gửi đến Backend, khiến người dùng không thể hoàn tất chức năng đổi mật khẩu.

- **Kết luận:** Đây là lỗi kiểm tra dữ liệu đầu vào (Input Validation) tại Frontend. Cần điều chỉnh Regex để kiểm tra đúng các điều kiện trong đặc tả, đồng thời cho phép các ký tự đặc biệt hợp lệ.

## Bằng chứng ảnh chụp (Playwright)

![BUG-03 — Regex mật khẩu frontend chặn mật khẩu hợp lệ Abcdef1!](https://github.com/HuynhDucThinh/Software-Testing-HW04/blob/main/bugs/evidence/FR03/FR03-BV-TC03.png?raw=true)

*(Tệp ảnh local: `bugs/evidence/FR03/FR03-BV-TC03.png`)*