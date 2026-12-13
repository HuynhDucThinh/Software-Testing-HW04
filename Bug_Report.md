# BÁO CÁO LỖI HỢP NHẤT (BUG REPORT) — HW04 AUTOMATION TESTING

- **Sinh viên:** Huỳnh Đức Thịnh — **MSSV:** `23120199`
- **Repository GitHub:** https://github.com/HuynhDucThinh/Software-Testing-HW04
- **Trang GitHub Issues (`#1` → `#11`):** https://github.com/HuynhDucThinh/Software-Testing-HW04/issues

---

# Bug Report Index — HW04 Automation Testing (`23120199`)

> Repository Issues: https://github.com/HuynhDucThinh/Software-Testing-HW04/issues  
> Quy ước: Mã lỗi HW04 đánh số liên tiếp `BUG-01..BUG-11` kèm cột đối chiếu trực tiếp sang mã lỗi gốc của báo cáo HW02 (`BUG-001..BUG-013`). Các lỗi hồi quy kế thừa mô tả do chính sinh viên `23120199` đã viết ở HW02; các lỗi phát hiện mới ở HW04 do sinh viên tự viết. **Quy tắc ánh xạ:** mỗi TC Fail có đúng **1 bug chính** = bug của assertion thất bại đầu tiên (khớp `features/*/bug_groups.md`); bug khác mà TC đó cũng ghi nhận qua `expect.soft` được ghi là *đồng phát hiện* và không tính trùng.

| Bug ID (HW04) | Đối chiếu HW02 | Feature | TC Fail (bug chính) | File chi tiết | Trạng thái nội dung | GitHub Issue |
|---|---|---|---|---|---|---|
| `BUG-01` | Hồi quy `BUG-001` | `FR-03` | `FR03-EP-TC01` *(đồng phát hiện: `FR03-EP-TC02`)* | [BUG-01.md](./bugs/BUG-01.md) | Kế thừa HW02 (SV viết) | [#1](https://github.com/HuynhDucThinh/Software-Testing-HW04/issues/1) |
| `BUG-02` | Hồi quy `BUG-003` | `FR-03` | `FR03-EP-TC02`, `EP-TC22`, `EP-TC29`, `EP-TC30`, `EP-TC31` | [BUG-02.md](./bugs/BUG-02.md) | Kế thừa HW02 (SV viết) | [#2](https://github.com/HuynhDucThinh/Software-Testing-HW04/issues/2) |
| `BUG-03` | **Mới ở HW04 UI** | `FR-03` | `FR03-BV-TC03`, `FR03-BV-TC04`, `FR03-BV-TC05`, `FR03-BV-TC06` *(đồng phát hiện: `FR03-EP-TC02`)* | [BUG-03.md](./bugs/BUG-03.md) | SV tự viết | [#3](https://github.com/HuynhDucThinh/Software-Testing-HW04/issues/3) |
| `BUG-04` | Hồi quy `BUG-009` | `FR-14` | `FR14-EP-TC28` | [BUG-04.md](./bugs/BUG-04.md) | Kế thừa HW02 (SV viết) | [#4](https://github.com/HuynhDucThinh/Software-Testing-HW04/issues/4) |
| `BUG-05` | Hồi quy `BUG-010` | `FR-14` | `FR14-EP-TC31`, `EP-TC13`, `EP-TC17`, `SR-TC01` | [BUG-05.md](./bugs/BUG-05.md) | Kế thừa HW02 (SV viết) | [#5](https://github.com/HuynhDucThinh/Software-Testing-HW04/issues/5) |
| `BUG-06` | Hồi quy `BUG-011` | `FR-14` | `FR14-EP-TC23` | [BUG-06.md](./bugs/BUG-06.md) | Kế thừa HW02 (SV viết) | [#6](https://github.com/HuynhDucThinh/Software-Testing-HW04/issues/6) |
| `BUG-07` | Hồi quy `BUG-013` | `FR-14` | `FR14-EP-TC30`, `FR14-OB-TC01` | [BUG-07.md](./bugs/BUG-07.md) | Kế thừa HW02 (SV viết) | [#7](https://github.com/HuynhDucThinh/Software-Testing-HW04/issues/7) |
| `BUG-08` | Hồi quy `BUG-004` | `FR-08` | `FR08-EP-TC24`, `EP-TC14`, `EP-TC15`, `EP-TC16`, `EP-TC17`, `SR-TC01` | [BUG-08.md](./bugs/BUG-08.md) | Kế thừa HW02 (SV viết) | [#8](https://github.com/HuynhDucThinh/Software-Testing-HW04/issues/8) |
| `BUG-09` | Hồi quy `BUG-005` | `FR-08` | `FR08-EP-TC20`, `FR08-BV-TC01` *(đồng phát hiện: `FR08-EP-TC22`)* | [BUG-09.md](./bugs/BUG-09.md) | Kế thừa HW02 (SV viết) | [#9](https://github.com/HuynhDucThinh/Software-Testing-HW04/issues/9) |
| `BUG-10` | Hồi quy `BUG-006` | `FR-08` | `FR08-EP-TC06` | [BUG-10.md](./bugs/BUG-10.md) | Kế thừa HW02 (SV viết) | [#10](https://github.com/HuynhDucThinh/Software-Testing-HW04/issues/10) |
| `BUG-11` | Hồi quy `BUG-008` | `FR-08` | `FR08-EP-TC21`, `EP-TC22`, `EP-TC30`, `EP-TC31` | [BUG-11.md](./bugs/BUG-11.md) | Kế thừa HW02 (SV viết) | [#11](https://github.com/HuynhDucThinh/Software-Testing-HW04/issues/11) |

> **Lưu ý về các ca Fail thuộc Câu hỏi mở đặc tả (không lập Bug Report):**
> - `FR03-SR-TC04` (Email viết IN HOA ở Bước 1 trả `404`): **Câu hỏi mở `Q6`** — đặc tả `FR-03` không quy định email phân biệt chữ hoa/thường.
> - `FR14-BV-TC05` (Tên danh mục dài `256` ký tự): **Câu hỏi mở `Q1/Q8`** — đặc tả `FR-14` không quy định trực tiếp cận trên độ dài tên danh mục (`255` ký tự là giả định tham chiếu từ `FR-15`).

## Ảnh chụp màn hình trang GitHub Issues (11 Issues đang Open)

![Trang GitHub Issues — 11 Bug Reports của HW04](./bugs/issues_page.jpg)

---

## BUG-01 — [HW04][FR-03] Mã OTP đặt lại mật khẩu chỉ có 4 chữ số thay vì 6 chữ số

### Thông tin chung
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

### Các bước tái hiện
1. Mở trang `http://localhost:5173/forgot-password`.
2. Nhập email tài khoản đã đăng ký, bấm **"Lấy mã OTP"**.
3. Xem mã OTP hiển thị trên banner xanh và nhãn ô nhập ở Bước 2.

### Kết quả mong đợi (theo đặc tả)
Hệ thống trả HTTP 200 và `resetToken` là chuỗi đúng **6 chữ số** (khớp `^\d{6}$`).

### Kết quả thực tế
HTTP 200 nhưng `resetToken` chỉ có **4 chữ số** (các lượt chạy chính thức trên Chromium/Firefox/WebKit lần lượt nhận `"5806"`, `"9941"`, `"1458"`). Trên giao diện, banner hiện `"Mã OTP của bạn là: <4 số>"` và nhãn ô nhập ghi cứng `"Mã OTP (4 số)"`.

### Nguyên nhân gốc
`backend/server.js` dòng 76:
```javascript
const resetToken = Math.floor(1000 + Math.random() * 9000).toString();
```
Công thức này chỉ sinh số từ `1000` đến `9999` nên OTP luôn có 4 chữ số. Nhãn `"Mã OTP (4 số)"` cũng được viết cứng ở `frontend-web/src/pages/ForgotPassword.jsx` dòng 69.

### Bằng chứng ảnh chụp (Playwright)
![BUG-01 — OTP chỉ có 4 chữ số trên Web UI](./bugs/evidence/FR03/FR03-EP-TC01.png)

*(Tệp ảnh local: `bugs/evidence/FR03/FR03-EP-TC01.png`)*

- **Liên kết GitHub Issue:** https://github.com/HuynhDucThinh/Software-Testing-HW04/issues/1

---

## BUG-02 — [HW04][FR-03] Form bước 2 thiếu ô "Xác nhận mật khẩu", thiếu chỉ báo bước và ô email sai type="email"

### Thông tin chung
- **Feature:** `FR-03` — Quên mật khẩu & Đặt lại mật khẩu (2 bước)
- **Test Case liên quan (bug chính):** `FR03-EP-TC02`, `FR03-EP-TC22`, `FR03-EP-TC29`, `FR03-EP-TC30`, `FR03-EP-TC31`
- **Mức độ nghiêm trọng (Severity):** Major (High)
- **Mức độ ưu tiên (Priority):** High
- **Thành phần:** Giao diện Web, trang `/forgot-password` (`frontend-web/src/pages/ForgotPassword.jsx`)
- **Môi trường tái hiện (HW04):** Windows 11, Playwright 1.66.0 — tái hiện 3/3 trình duyệt (Chromium, Firefox, WebKit)
- **Yêu cầu liên quan:** `README.md` FR-03 (dòng 35, 57, 59): có trường xác nhận mật khẩu và phải khớp mật khẩu mới; (dòng 52–53): có chỉ báo `"Bước 1 / 2"`, `"Bước 2 / 2"` và nút `"Quay lại đăng nhập"`; giả định `type="email"` kế thừa từ FR-02 dòng 44
- **Đối chiếu HW02:** Hồi quy từ `BUG-003` (nội dung kế thừa từ báo cáo HW02 của sinh viên `23120199`)

### Các bước tái hiện
1. Mở `http://localhost:5173/forgot-password` và quan sát Bước 1 (chỉ báo bước, nút quay lại đăng nhập, thuộc tính ô nhập Email).
2. Nhập email không đúng định dạng (`testeshop.com`) và bấm **"Lấy mã OTP"** để kiểm tra HTML5 validation.
3. Nhập email hợp lệ, bấm **"Lấy mã OTP"** và quan sát các ô nhập ở Bước 2.

### Kết quả mong đợi (theo đặc tả)
- Có chỉ báo `"Bước 1 / 2"` cùng nút `"Quay lại đăng nhập"` ở bước nhập email và `"Bước 2 / 2"` ở bước đặt lại mật khẩu.
- Ô Email có `type="email"` kích hoạt HTML5 validation chặn submit khi sai định dạng.
- Form Bước 2 có đủ 3 ô: mã OTP, mật khẩu mới và **xác nhận mật khẩu** (cả hai ô mật khẩu có `type="password"`). Nếu xác nhận không khớp thì báo lỗi và không đổi mật khẩu.

### Kết quả thực tế
- Không có chỉ báo `"Bước 1 / 2"` hay `"Bước 2 / 2"`, và trong khung form Bước 1 không có nút `"Quay lại đăng nhập"`.
- Ô Email khai báo `type="text"` nên không kích hoạt HTML5 format validation và vẫn gửi request `POST /api/forgot-password` với `testeshop.com`.
- Form Bước 2 chỉ có hai ô: `"Mã OTP (4 số)"` và `"Mật khẩu mới"`. Hoàn toàn không có ô **Xác nhận mật khẩu** trên DOM nên `FR03-EP-TC22` và `FR03-EP-TC31` đều Fail trên cả 3 trình duyệt.

### Nguyên nhân gốc
`frontend-web/src/pages/ForgotPassword.jsx`:
- Phần `step === 1` (dòng 45–61) dùng `<input type="text" ... />` và thiếu phần tử Step Indicator / nút quay lại đăng nhập.
- Phần `step === 2` (dòng 63–97) chỉ có hai thẻ `<input>` cho `resetToken` và `newPassword`; component không có state `confirmPassword` và không có bước so khớp trước khi gọi API.

### Bằng chứng ảnh chụp (Playwright)
![BUG-02 — Thiếu chỉ báo bước & nút quay lại đăng nhập](./bugs/evidence/FR03/FR03-EP-TC29.png)

![BUG-02 — Ô Email dùng type=text không chặn HTML5](./bugs/evidence/FR03/FR03-EP-TC30.png)

![BUG-02 — Form Bước 2 thiếu ô Xác nhận mật khẩu](./bugs/evidence/FR03/FR03-EP-TC31.png)

- **Liên kết GitHub Issue:** https://github.com/HuynhDucThinh/Software-Testing-HW04/issues/2

---

## BUG-03 — [HW04][FR-03] Regex kiểm tra mật khẩu không chấp nhận mật khẩu hợp lệ

### Thông tin chung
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

### Các bước tái hiện
1. Truy cập trang `http://localhost:5173/forgot-password`.
2. Tại Bước 1, nhập email của tài khoản đã đăng ký, nhấn **"Lấy mã OTP"** để chuyển sang Bước 2. Lấy mã OTP được hiển thị trên banner.
3. Tại Bước 2, nhập mã OTP hợp lệ và mật khẩu mới đáp ứng đặc tả, ví dụ:
   - `Abcdef1!` (8 ký tự).
   - `NewPass123!`.
   - Chuỗi mật khẩu hợp lệ có độ dài 128 ký tự (`Aa1!...`).
4. Nhấn **"Đổi mật khẩu"** và quan sát thông báo trên giao diện cũng như request `POST /api/reset-password` trong Network.

### Kết quả mong đợi (theo đặc tả)
- Giao diện phải chấp nhận mật khẩu có tối thiểu 8 ký tự, bao gồm chữ hoa, chữ thường, chữ số và ít nhất một ký tự đặc biệt.
- Hệ thống gửi request `POST /api/reset-password` đến Backend và nhận phản hồi HTTP 200 khi thông tin hợp lệ.
- Hiển thị thông báo đổi mật khẩu thành công và chuyển người dùng về trang `/login`.
- Người dùng có thể đăng nhập bằng mật khẩu mới vừa thiết lập.

### Kết quả thực tế
- Trên cả 3 trình duyệt Chromium, Firefox và WebKit, hệ thống đều từ chối các mật khẩu hợp lệ với thông báo:

  `Mật khẩu quá yếu! Phải dài tối thiểu 8 ký tự, gồm chữ hoa, chữ thường, số và KÝ TỰ ĐẶC BIỆT.`

- Request `POST /api/reset-password` không được gửi đi do mật khẩu bị chặn ngay tại bước kiểm tra phía Client.
- URL vẫn giữ nguyên tại `http://localhost:5173/forgot-password`.
- Người dùng không thể hoàn tất thao tác đặt lại mật khẩu mặc dù mật khẩu đã đáp ứng đầy đủ yêu cầu đặc tả.

**Assertion Fail:**
`Error: POST /api/reset-password phải được gửi cho mật khẩu hợp lệ`

**Quan sát thực tế:**
`POST /api/reset-password=KHÔNG gửi (bị chặn ở client) | alert="Mật khẩu quá yếu! Phải dài tối thiểu 8 ký tự, gồm chữ hoa, chữ thường, số và KÝ TỰ ĐẶC BIỆT." | URL=http://localhost:5173/forgot-password`

### Nguyên nhân gốc
- Tại file `frontend-web/src/pages/ForgotPassword.jsx`, dòng 26, biểu thức Regex kiểm tra mật khẩu được khai báo như sau:

  ```javascript
  const flawedStrongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*\s)[A-Za-z\d\s]{8,}$/;
  ```

- Biểu thức Regex trên có hai vấn đề không phù hợp với đặc tả:
  1. **Bắt buộc khoảng trắng:** Điều kiện `(?=.*\s)` yêu cầu mật khẩu phải chứa ít nhất một khoảng trắng, trong khi đặc tả không yêu cầu điều này.
  2. **Không cho phép ký tự đặc biệt:** Nhóm ký tự `[A-Za-z\d\s]` chỉ chấp nhận chữ cái, chữ số và khoảng trắng, không bao gồm các ký tự đặc biệt như `!`, `@`, `#`...

- Vì vậy, những mật khẩu hợp lệ như `Abcdef1!` hoặc `NewPass123!` đều bị Regex từ chối ngay tại Frontend. Request đặt lại mật khẩu không được gửi đến Backend, khiến người dùng không thể hoàn tất chức năng đổi mật khẩu.

- **Kết luận:** Đây là lỗi kiểm tra dữ liệu đầu vào (Input Validation) tại Frontend. Cần điều chỉnh Regex để kiểm tra đúng các điều kiện trong đặc tả, đồng thời cho phép các ký tự đặc biệt hợp lệ.

### Bằng chứng ảnh chụp (Playwright)

![BUG-03 — Regex mật khẩu frontend chặn mật khẩu hợp lệ Abcdef1!](./bugs/evidence/FR03/FR03-BV-TC03.png)

*(Tệp ảnh local: `bugs/evidence/FR03/FR03-BV-TC03.png`)*

- **Liên kết GitHub Issue:** https://github.com/HuynhDucThinh/Software-Testing-HW04/issues/3

---

## BUG-04 — [HW04][FR-14] Lỗ hổng bảo mật thiếu kiểm tra phân quyền Admin (RBAC) cho phép tài khoản role='user' truy cập Quản lý Danh mục

### Thông tin chung
- **Feature:** `FR-14` — Quản lý Danh mục (Category CRUD – Web Admin)
- **Test Case liên quan (bug chính):** `FR14-EP-TC28`
- **Mức độ nghiêm trọng (Severity):** `Critical` (Bảo mật — Broken Access Control)
- **Mức độ ưu tiên (Priority):** `High`
- **Thành phần:** Giao diện Web Admin `http://localhost:5174` (`frontend-admin/src/App.jsx`) và các API `POST/PUT/DELETE /api/categories` (`backend/server.js`)
- **Môi trường tái hiện (HW04):** Windows 11, Playwright 1.66.0 — tái hiện 3/3 trình duyệt:
  - Chromium (`reports/FR14_chromium_20261212T204241/`)
  - Firefox (`reports/FR14_firefox_20261212T204322/`)
  - WebKit (`reports/FR14_webkit_20261212T204500/`)
- **Yêu cầu liên quan:** `README.md` FR-12 (dòng 174–180): phân hệ Admin và các API thay đổi dữ liệu danh mục chỉ dành cho tài khoản có `role = 'admin'`; SEC-03 (dòng 280): phải kiểm tra `role = 'admin'` trong Token, không chỉ kiểm tra sự tồn tại của Token.
- **Đối chiếu HW02:** Hồi quy từ `BUG-009` (nội dung kế thừa từ báo cáo HW02 của sinh viên `23120199`)

### Các bước tái hiện
1. Đăng nhập tài khoản người dùng thường (`role = 'user'`) qua `POST /api/login` để lấy JWT `token_user`.
2. Mở cổng Web Admin `http://localhost:5174` với `localStorage.setItem("adminToken", token_user)`.
3. Bấm vào mục **"Danh mục"** trên thanh điều hướng bên trái và quan sát màn hình Quản lý Danh mục.

### Kết quả mong đợi (theo đặc tả)
- Giao diện Web Admin phải xác minh vai trò `role === 'admin'`, chặn truy cập và buộc quay về màn hình `Admin Login`, không hiển thị trang Quản lý Danh mục đối với tài khoản thường.
- Các API `POST`, `PUT`, `DELETE /api/categories` phải từ chối truy cập với mã `HTTP 403 Forbidden` khi JWT không mang `role = 'admin'`.

### Kết quả thực tế
- Trên cả 3 trình duyệt (Chromium, Firefox, WebKit), tài khoản `role = 'user'` vào thẳng được bảng điều khiển `EShop Admin`, mở được tab **"Quản lý Danh mục"**, xem toàn bộ 3 danh mục và thấy đầy đủ form **"Thêm mới"** cùng các nút **"Xóa"**.
- Phía Backend cũng chỉ kiểm tra chữ ký JWT hợp lệ mà không kiểm tra `role`, cho phép token người dùng thường thêm/sửa/xóa trực tiếp bảng `categories`.

**Assertion Fail:**
`Error: Tài khoản role="user" phải bị đẩy về màn hình Admin Login`

**Quan sát thực tế:**
`API=mount-with-user-JWT | UI_rows=3 | DB_rows=3 | dialog="(none)" | note=categoryTabAccessibleByRegularUser=true`

### Nguyên nhân gốc
- `frontend-admin/src/App.jsx` (dòng 7, 34–59, 188): Khi ứng dụng khởi chạy với `adminToken` trong `localStorage`, component chỉ kiểm tra `if (!token)` mà không giải mã hoặc gọi API xác minh `role === 'admin'`.
- `backend/server.js` (dòng 104–114, 253–282): Các route `POST`, `PUT`, `DELETE /api/categories` chỉ gắn middleware `authenticateToken` mà thiếu kiểm tra `if (req.user.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });`.

### Bằng chứng ảnh chụp (Playwright)
![BUG-04 — Tài khoản role=user mở được trang Quản lý Danh mục trên Web Admin](./bugs/evidence/FR14/FR14-EP-TC28.png)

*(Tệp ảnh local: `bugs/evidence/FR14/FR14-EP-TC28.png`)*

- **Liên kết GitHub Issue:** https://github.com/HuynhDucThinh/Software-Testing-HW04/issues/4

---

## BUG-05 — [HW04][FR-14] Thiếu kiểm tra hợp lệ trường tên danh mục (chấp nhận tên rỗng, toàn khoảng trắng, không trim và trùng tên)

### Thông tin chung
- **Feature:** `FR-14` — Quản lý Danh mục (Category CRUD – Web Admin)
- **Test Case liên quan (bug chính):** `FR14-EP-TC31`, `FR14-EP-TC13`, `FR14-EP-TC17`, `FR14-SR-TC01`
- **Mức độ nghiêm trọng (Severity):** `Major (High)`
- **Mức độ ưu tiên (Priority):** `High`
- **Thành phần:** Form Quản lý Danh mục trên `http://localhost:5174` (`frontend-admin/src/App.jsx`) và API `POST /api/categories` (`backend/server.js`)
- **Môi trường tái hiện (HW04):** Windows 11, Playwright 1.66.0 — tái hiện 3/3 trình duyệt:
  - Chromium (`reports/FR14_chromium_20261212T204241/`)
  - Firefox (`reports/FR14_firefox_20261212T204322/`)
  - WebKit (`reports/FR14_webkit_20261212T204500/`)
- **Yêu cầu liên quan:** `README.md` FR-14 (dòng 188–189): *"Tên danh mục là bắt buộc, không được để trống"*; FR-22 (dòng 252–255); giả định chuẩn hóa chuỗi khoảng trắng & chống trùng lặp tên danh mục (`Q2`, `Q3` kế thừa từ HW02).
- **Đối chiếu HW02:** Hồi quy từ `BUG-010` (nội dung kế thừa từ báo cáo HW02 của sinh viên `23120199`)

### Các bước tái hiện
1. Đăng nhập Web Admin `http://localhost:5174` bằng tài khoản `admin@eshop.com`, mở tab **"Danh mục"**.
2. Để trống ô **"Tên danh mục mới"** (`""`) rồi bấm **"Thêm mới"** (`FR14-EP-TC31`).
3. Nhập chuỗi 5 dấu cách (`"     "`) rồi bấm **"Thêm mới"** (`FR14-EP-TC13`).
4. Nhập `"Điện thoại"` (trùng danh mục `#1` đang tồn tại) hoặc `"  điện thoại  "` (dư khoảng trắng hai đầu và khác hoa/thường) rồi bấm **"Thêm mới"** (`FR14-EP-TC17`, `FR14-SR-TC01`).

### Kết quả mong đợi (theo đặc tả)
- Khi ô nhập trống hoặc chỉ gồm khoảng trắng, giao diện phải chặn gửi request / báo lỗi và Backend phải từ chối (`HTTP 400 Bad Request`), giữ nguyên 3 danh mục gốc.
- Khi nhập tên trùng với danh mục đã có (sau khi `trim()` và không phân biệt chữ hoa/thường), hệ thống phải từ chối (`HTTP 400/409`) và báo lỗi trùng tên.

### Kết quả thực tế
- Trên cả 3 trình duyệt, form không kích hoạt HTML5 validation (`html5Valid=true`) và không hiển thị thông báo lỗi.
- Backend trả về `HTTP 200 OK` cho tất cả 4 trường hợp, chèn trực tiếp bản ghi tên rỗng `""`, bản ghi toàn khoảng trắng `"     "`, và các bản ghi trùng tên `"Điện thoại"` / `"  điện thoại  "` làm bảng tăng từ 3 lên 4 dòng.

**Assertion Fail:**
`Error: Backend phải từ chối dữ liệu không hợp lệ bằng mã HTTP 4xx`

**Quan sát thực tế:**
`API=POST=200 | UI_rows=4 | DB_rows=4 | dialog="(none)" | note=html5Valid=true, inlineErr=false`

### Nguyên nhân gốc
- `frontend-admin/src/App.jsx` (dòng 142–151, 298–307): Hàm `handleCategorySubmit` không kiểm tra `newCategory.trim()` trước khi gọi API, và thẻ `<input placeholder="Tên danh mục mới">` không có thuộc tính `required`.
- `backend/server.js` (dòng 253–259): `POST /api/categories` lấy thẳng `const { name } = req.body` chèn vào `INSERT INTO categories (name) VALUES (?)` mà không kiểm tra rỗng, không `.trim()` và không kiểm tra trùng tên.
- `backend/database.js` (dòng 25–28): Bảng `categories` khai báo `name TEXT` không có ràng buộc `NOT NULL` hay `UNIQUE`.

### Bằng chứng ảnh chụp (Playwright)
![BUG-05 — Web Admin tạo dòng danh mục có cột Tên trống rỗng (FR14-EP-TC31)](./bugs/evidence/FR14/FR14-EP-TC31.png)

![BUG-05 — Web Admin cho phép tạo trùng danh mục Điện thoại lần 2 (FR14-EP-TC17)](./bugs/evidence/FR14/FR14-EP-TC17.png)

*(Tệp ảnh local: `bugs/evidence/FR14/FR14-EP-TC31.png`, `bugs/evidence/FR14/FR14-EP-TC17.png`)*

- **Liên kết GitHub Issue:** https://github.com/HuynhDucThinh/Software-Testing-HW04/issues/5

---

## BUG-06 — [HW04][FR-14] Cho phép xóa danh mục đang có sản phẩm tham chiếu gây mồ côi dữ liệu sản phẩm

### Thông tin chung
- **Feature:** `FR-14` — Quản lý Danh mục (Category CRUD – Web Admin)
- **Test Case liên quan (bug chính):** `FR14-EP-TC23`
- **Mức độ nghiêm trọng (Severity):** `Major (High)` (Toàn vẹn dữ liệu — Foreign Key Integrity)
- **Mức độ ưu tiên (Priority):** `High`
- **Thành phần:** Bảng Quản lý Danh mục trên `http://localhost:5174` và API `DELETE /api/categories/:id` (`backend/server.js`)
- **Môi trường tái hiện (HW04):** Windows 11, Playwright 1.66.0 — tái hiện 3/3 trình duyệt:
  - Chromium (`reports/FR14_chromium_20261212T204241/`)
  - Firefox (`reports/FR14_firefox_20261212T204322/`)
  - WebKit (`reports/FR14_webkit_20261212T204500/`)
- **Yêu cầu liên quan:** `README.md` FR-14 (dòng 186–190) & FR-15 (dòng 197: danh mục của sản phẩm bắt buộc thuộc danh sách có sẵn); ràng buộc toàn vẹn tham chiếu Danh mục – Sản phẩm (`R5/Q5` kế thừa từ HW02).
- **Đối chiếu HW02:** Hồi quy từ `BUG-011` (nội dung kế thừa từ báo cáo HW02 của sinh viên `23120199`)

### Các bước tái hiện
1. Trên CSDL chuẩn (danh mục `#1 Điện thoại` đang được tham chiếu bởi 2 sản phẩm `#1 iPhone 15 Pro Max` và `#2 Samsung Galaxy S24 Ultra` có `category_id = 1`), đăng nhập Web Admin `http://localhost:5174` và mở tab **"Danh mục"**.
2. Bấm nút **"Xóa"** tại dòng `#1 Điện thoại`.
3. Kiểm tra lại bảng danh mục trên giao diện và đối chiếu `GET /api/categories`, `GET /api/products`.

### Kết quả mong đợi (theo đặc tả)
- Hệ thống phải kiểm tra ràng buộc tham chiếu với bảng `products`, từ chối xóa danh mục đang có sản phẩm (`HTTP 400/409`), hiển thị thông báo lỗi trên giao diện và giữ nguyên dòng `#1 Điện thoại`.

### Kết quả thực tế
- Trên cả 3 trình duyệt, `DELETE /api/categories/1` trả về `HTTP 200 OK` và xóa mất dòng `#1 Điện thoại` khỏi bảng (còn 2 dòng `#2 Laptop`, `#3 Phụ kiện`).
- Kiểm tra `GET /api/products` ngay sau đó ghi nhận **2 sản phẩm vẫn mang `category_id = 1`** trỏ tới danh mục đã bị xóa (`orphanedProductsWithCategoryId1=2`), gây mồ côi dữ liệu sản phẩm.

**Assertion Fail:**
`Error: Không được trả 2xx khi xóa danh mục #1 đang có sản phẩm tham chiếu`

**Quan sát thực tế:**
`API=DELETE=200 | UI_rows=2 | DB_rows=2 | dialog="(none)" | note=orphanedProductsWithCategoryId1=2`

### Nguyên nhân gốc
- `backend/server.js` (dòng 273–282): Endpoint `DELETE /api/categories/:id` chạy thẳng lệnh `DELETE FROM categories WHERE id = ?` mà không kiểm tra `SELECT COUNT(*) FROM products WHERE category_id = ?`.
- `backend/database.js` (dòng 66–73): Bảng `products` khai báo cột `category_id INTEGER` nhưng không khai báo ràng buộc khóa ngoại `FOREIGN KEY (category_id) REFERENCES categories(id)` và không bật `PRAGMA foreign_keys = ON`.

### Bằng chứng ảnh chụp (Playwright)
![BUG-06 — Danh mục #1 Điện thoại bị xóa mất dù đang có 2 sản phẩm tham chiếu](./bugs/evidence/FR14/FR14-EP-TC23.png)

*(Tệp ảnh local: `bugs/evidence/FR14/FR14-EP-TC23.png`)*

- **Liên kết GitHub Issue:** https://github.com/HuynhDucThinh/Software-Testing-HW04/issues/6

---

## BUG-07 — [HW04][FR-14] Giao diện Quản lý Danh mục thiếu nhãn đánh dấu `*` cho trường bắt buộc và thiếu Empty State khi bảng trống

### Thông tin chung
- **Feature:** `FR-14` — Quản lý Danh mục (Category CRUD – Web Admin)
- **Test Case liên quan (bug chính):** `FR14-EP-TC30`, `FR14-OB-TC01`
- **Mức độ nghiêm trọng (Severity):** `Medium` (UI/UX)
- **Mức độ ưu tiên (Priority):** `Medium`
- **Thành phần:** Giao diện Web Admin `http://localhost:5174` — tab Quản lý Danh mục (`frontend-admin/src/App.jsx`)
- **Môi trường tái hiện (HW04):** Windows 11, Playwright 1.66.0 — tái hiện 3/3 trình duyệt:
  - Chromium (`reports/FR14_chromium_20261212T204241/`)
  - Firefox (`reports/FR14_firefox_20261212T204322/`)
  - WebKit (`reports/FR14_webkit_20261212T204500/`)
- **Yêu cầu liên quan:** `README.md` FR-14 (dòng 189: tên danh mục là bắt buộc), FR-22 (dòng 252: tất cả trường bắt buộc phải có ký hiệu `*` bên cạnh nhãn), FR-24 (dòng 269: trang trống Empty State phải có icon/hình minh họa và thông báo thân thiện).
- **Đối chiếu HW02:** Hồi quy từ `BUG-013` (nội dung kế thừa từ báo cáo HW02 của sinh viên `23120199`)

### Các bước tái hiện
1. Đăng nhập Web Admin `http://localhost:5174` bằng tài khoản `admin@eshop.com` và mở tab **"Danh mục"**.
2. Quan sát khu vực form thêm danh mục mới để kiểm tra thẻ `<label>` và ký hiệu dấu `*` (`FR14-EP-TC30`).
3. Lần lượt bấm nút **"Xóa"** trên cả 3 danh mục mặc định (`#1`, `#2`, `#3`) để đưa danh sách về `0` bản ghi và quan sát vùng hiển thị bảng (`FR14-OB-TC01`).

### Kết quả mong đợi (theo đặc tả)
- Ô nhập tên danh mục bắt buộc phải có thẻ `<label>` hiển thị rõ ràng kèm dấu `*` bên cạnh (`FR-22`).
- Khi danh sách có `0` danh mục, giao diện phải hiển thị trạng thái trống (**Empty State**) gồm icon/hình minh họa (`svg`/`img`) và thông báo hướng dẫn thân thiện (`FR-24`).

### Kết quả thực tế
- Form thêm danh mục chỉ có thẻ `<input placeholder="Tên danh mục mới">` và nút `"Thêm mới"`, hoàn toàn không có thẻ `<label>` và không có dấu `*` (`requiredAsteriskLabels=0`).
- Khi xóa hết danh mục về `0` bản ghi, giao diện chỉ còn khung bảng trống với dòng tiêu đề cột (`ID`, `Tên Danh Mục`, `Hành Động`), không có icon/hình minh họa và không có thông báo Empty State (`emptyStateGraphics=0, emptyStateMsg=0`).

**Assertion Fail:**
- `FR14-EP-TC30`: `Error: Form phải có thẻ <label> đánh dấu * cho trường Tên danh mục bắt buộc`
- `FR14-OB-TC01`: `Error: Khi danh sách trống (0 bản ghi) phải có icon/hình minh họa Empty State (FR-24)`

**Quan sát thực tế:**
- `FR14-EP-TC30`: `API=GET-only | UI_rows=3 | DB_rows=3 | dialog="(none)" | note=requiredAsteriskLabels=0`
- `FR14-OB-TC01`: `API=DELETE-all-3-seed-categories | UI_rows=0 | DB_rows=0 | dialog="(none)" | note=emptyStateGraphics=0, emptyStateMsg=0`

### Nguyên nhân gốc
- `frontend-admin/src/App.jsx` (dòng 297–308): Form thêm danh mục chỉ khai báo `<input>` kèm `placeholder` và `<button>`, không khai báo phần tử `<label>` có ký hiệu `*`.
- `frontend-admin/src/App.jsx` (dòng 309–333): Phần thân bảng `<tbody>` chỉ gọi `categories.map(...)` mà không có nhánh điều kiện `categories.length === 0` để render Empty State (icon + thông báo hướng dẫn).

### Bằng chứng ảnh chụp (Playwright)
![BUG-07 — Form thêm danh mục thiếu nhãn label kèm dấu sao bắt buộc (FR14-EP-TC30)](./bugs/evidence/FR14/FR14-EP-TC30.png)

![BUG-07 — Bảng trống không có Empty State khi xóa hết về 0 danh mục (FR14-OB-TC01)](./bugs/evidence/FR14/FR14-OB-TC01.png)

*(Tệp ảnh local: `bugs/evidence/FR14/FR14-EP-TC30.png`, `bugs/evidence/FR14/FR14-OB-TC01.png`)*

- **Liên kết GitHub Issue:** https://github.com/HuynhDucThinh/Software-Testing-HW04/issues/7

---

## BUG-08 — [HW04][FR-08] Lỗ hổng bảo mật Gian lận tổng tiền thanh toán: giao diện cho phép gõ sửa trực tiếp tổng tiền và Backend không tự tính lại từ CSDL

### Thông tin chung
- **Feature:** `FR-08` — Thanh toán (Checkout – Web User)
- **Test Case liên quan (bug chính):** `FR08-EP-TC24`, `FR08-EP-TC14`, `FR08-EP-TC15`, `FR08-EP-TC16`, `FR08-EP-TC17`, `FR08-SR-TC01`
- **Mức độ nghiêm trọng (Severity):** `Critical` (Bảo mật & Logic nghiệp vụ — Price Tampering)
- **Mức độ ưu tiên (Priority):** `High`
- **Thành phần:** Trang `http://localhost:5173/checkout` (`frontend-web/src/pages/Checkout.jsx`) và API `POST /api/checkout` (`backend/server.js`)
- **Môi trường tái hiện (HW04):** Windows 11, Playwright 1.66.0 — tái hiện 3/3 trình duyệt:
  - Chromium (`reports/FR08_chromium_20261213T220831/`)
  - Firefox (`reports/FR08_firefox_20261213T220905/`)
  - WebKit (`reports/FR08_webkit_20261213T221024/`)
- **Yêu cầu liên quan:** `README.md` FR-08 (dòng 105): *"Tổng tiền thanh toán được tính tự động từ giỏ hàng và không cho phép người dùng chỉnh sửa trực tiếp"*; (dòng 107): *"Backend phải tự tính lại tổng tiền; không chấp nhận giá trị total_amount do client gửi lên"*; giả định `Q2` kế thừa từ HW02.
- **Đối chiếu HW02:** Hồi quy từ `BUG-004` (nội dung kế thừa từ báo cáo HW02 của sinh viên `23120199`)

### Các bước tái hiện
1. Đăng nhập tài khoản người dùng trên `http://localhost:5173`, thêm sản phẩm `#1 iPhone 15 Pro Max` (`30,000,000`₫) vào giỏ hàng, sau đó vào **Giỏ hàng** → bấm **"Tiến hành thanh toán"** để sang `/checkout`.
2. Quan sát trường **"Tổng tiền thanh toán (VND):"** trên giao diện (`FR08-EP-TC24`).
3. Sửa trực tiếp giá trị trong ô tổng tiền thành `1`₫ (`FR08-EP-TC14`) hoặc số âm `-1`₫ (`FR08-EP-TC17`) rồi bấm **"Xác Nhận Thanh Toán"** và kiểm tra `GET /api/orders/my-orders`.
4. Hoặc giữ nguyên ô tổng tiền nhưng trước lúc người dùng bấm thanh toán, Admin cập nhật giá sản phẩm `#1` trong CSDL thành `30,050,000`₫, sau đó người dùng bấm **"Xác Nhận Thanh Toán"** (`FR08-SR-TC01`).

### Kết quả mong đợi (theo đặc tả)
- Trên giao diện `/checkout`, tổng tiền phải được tính tự động và chỉ hiển thị tĩnh hoặc `readOnly`/`disabled`, không tồn tại ô `<input>` cho phép người dùng tự gõ sửa.
- Backend bắt buộc phải tự truy vấn đơn giá sản phẩm mới nhất từ CSDL để tính lại tổng tiền thực tế (`30,000,000`₫ hoặc `30,050,000`₫ ở `SR-TC01`) hoặc từ chối request giả mạo (`4xx`), tuyệt đối không lưu số tiền `1`₫, `-1`₫ hay giá cũ do client gửi lên.

### Kết quả thực tế
- Trên cả 3 trình duyệt, giao diện `/checkout` render thẻ `<input type="number">` cho phép người dùng gõ sửa tổng tiền tùy ý (`is_editable=true`).
- Khi sửa thành `1`₫ hoặc `-1`₫ và bấm đặt hàng, Backend trả `HTTP 200 OK` và lưu trực tiếp đơn hàng trong CSDL với `total_amount = 1` hoặc `total_amount = -1` (mua sản phẩm 30 triệu với giá 1 đồng hoặc số âm).
- Khi Admin đã đổi giá sản phẩm `#1` lên `30,050,000`₫ trước lúc thanh toán (`FR08-SR-TC01`), Backend vẫn lưu đơn hàng theo giá cũ `30,000,000`₫ mà client gửi lên.

**Assertion Fail:**
- `FR08-EP-TC24`: `Error: Tổng tiền thanh toán trên /checkout không được phép có ô <input> cho người dùng chỉnh sửa trực tiếp (FR-08 dòng 105)`
- `FR08-EP-TC14` / `EP-TC17`: `Error: Backend bắt buộc phải tự tính lại đúng tổng tiền thực của giỏ hàng, tuyệt đối không lưu số tiền gian lận từ client (FR-08 dòng 107, Q2)`
- `FR08-SR-TC01`: `Error: Backend phải tự tính tổng tiền đơn hàng theo giá sản phẩm mới nhất trong CSDL thay vì dùng giá cũ từ client (FR-08 dòng 107, R1)`

**Quan sát thực tế:**
- `FR08-EP-TC14`: `API=200 | orders=0->1 | latest_total=1 | note=real_total=30000000,tampered_input=1`
- `FR08-EP-TC17`: `API=200 | orders=0->1 | latest_total=-1 | note=real_total=30000000,tampered_input=-1`
- `FR08-SR-TC01`: `API=200 | orders=0->1 | latest_total=30000000 | note=old_price=30000000,db_new_price=30050000`

### Nguyên nhân gốc
- `frontend-web/src/pages/Checkout.jsx` (dòng 14, 91–103): Khai báo state `editableTotal` gắn vào `<input type="number" value={editableTotal} onChange={...} />` và gửi thẳng `total_amount: finalAmount` lên API.
- `backend/server.js` (dòng 301–313): Handler `POST /api/checkout` lấy trực tiếp `const { total_amount, shipping_address } = req.body` chèn thẳng vào `INSERT INTO orders ...` mà không đọc lại danh sách sản phẩm hay đơn giá thực trong CSDL.

### Bằng chứng ảnh chụp (Playwright)
![BUG-08 — Giao diện /checkout có ô input cho phép sửa trực tiếp tổng tiền thành 1 đồng (FR08-EP-TC14)](./bugs/evidence/FR08/FR08_BUG004_EP-TC14_tampered_1vnd.png)

![BUG-08 — Ô input type=number cho phép chỉnh sửa tổng tiền (FR08-EP-TC24)](./bugs/evidence/FR08/FR08_BUG004_EP-TC24_editable_total.png)

*(Tệp ảnh local: `bugs/evidence/FR08/FR08_BUG004_EP-TC14_tampered_1vnd.png`, `bugs/evidence/FR08/FR08_BUG004_EP-TC24_editable_total.png`, `bugs/evidence/FR08/FR08_BUG004_SR-TC01_stale_price.png`)*

- **Liên kết GitHub Issue:** https://github.com/HuynhDucThinh/Software-Testing-HW04/issues/8

---

## BUG-09 — [HW04][FR-08] Giỏ hàng không được xóa sau khi thanh toán thành công, cho phép đặt lặp đơn hàng trùng thứ 2

### Thông tin chung
- **Feature:** `FR-08` — Thanh toán (Checkout – Web User)
- **Test Case liên quan (bug chính):** `FR08-EP-TC20`, `FR08-BV-TC01`
- **Đồng phát hiện qua `expect.soft`:** `FR08-EP-TC22` (bug chính: `BUG-11`)
- **Mức độ nghiêm trọng (Severity):** `Major (High)`
- **Mức độ ưu tiên (Priority):** `High`
- **Thành phần:** Trang `/checkout` (`frontend-web/src/pages/Checkout.jsx`) và API `POST /api/checkout` (`backend/server.js`)
- **Môi trường tái hiện (HW04):** Windows 11, Playwright 1.66.0 — tái hiện 3/3 trình duyệt:
  - Chromium (`reports/FR08_chromium_20261213T220831/`)
  - Firefox (`reports/FR08_firefox_20261213T220905/`)
  - WebKit (`reports/FR08_webkit_20261213T221024/`)
- **Yêu cầu liên quan:** `README.md` FR-08 (dòng 108): *"Sau thanh toán thành công, giỏ hàng được xóa"* (ràng buộc `R2` kế thừa từ HW02).
- **Đối chiếu HW02:** Hồi quy từ `BUG-005` (nội dung kế thừa từ báo cáo HW02 của sinh viên `23120199`)

### Các bước tái hiện
1. Đăng nhập trên `http://localhost:5173`, thêm 1 hoặc 2 sản phẩm vào giỏ hàng, vào **Giỏ hàng** → bấm **"Tiến hành thanh toán"** → tại `/checkout` bấm **"Xác Nhận Thanh Toán"** lần 1 (nhận màn hình *"Thanh toán thành công!"*, tạo đơn hàng thứ 1).
2. Bấm **"Quay lại trang chủ"**, sau đó bấm vào liên kết **"Giỏ hàng"** trên thanh Header (`FR08-BV-TC01`, `FR08-EP-TC22`).
3. Tại trang `/cart` (khi thấy sản phẩm cũ vẫn còn), bấm tiếp **"Tiến hành thanh toán"** → **"Xác Nhận Thanh Toán"** lần 2 (`FR08-EP-TC20`) và kiểm tra `GET /api/orders/my-orders`.

### Kết quả mong đợi (theo đặc tả)
- Ngay sau khi thanh toán thành công, toàn bộ giỏ hàng của người dùng phải được làm sạch (trang `/cart` hiển thị *"Giỏ hàng của bạn đang trống"* với `0` dòng sản phẩm).
- Người dùng không thể tiếp tục bấm đặt lại lần 2 từ giỏ hàng cũ; tổng số đơn hàng trong `GET /api/orders/my-orders` giữ nguyên `1`.

### Kết quả thực tế
- Trên cả 3 trình duyệt, sau khi thanh toán thành công và quay lại `/cart`, toàn bộ sản phẩm vừa đặt vẫn nằm nguyên trong bảng giỏ hàng (`cart_after=1_rows` ở `BV-TC01`, `cart_after=2_rows` ở `EP-TC22`).
- Khi bấm tiếp sang `/checkout` và xác nhận lần 2 (`FR08-EP-TC20`), hệ thống trả tiếp `HTTP 200 OK` và tạo ra **đơn hàng trùng thứ 2** trong CSDL (`orders=1->2`).

**Assertion Fail:**
- `FR08-EP-TC20`: `Error: Giỏ hàng sau lần thanh toán thứ 1 phải rỗng để không cho phép đi tiếp sang thanh toán lần 2 (R2)`
- `FR08-BV-TC01`: `Error: Sau khi thanh toán giỏ hàng biên LB=1 sản phẩm, trang /cart phải hiển thị trạng thái giỏ trống (FR-08 dòng 108)`

**Quan sát thực tế:**
- `FR08-EP-TC20`: `API=1st=200,2nd=200 | orders=1->2 | latest_total=30000000 | cart_after=1_rows_after_1st`
- `FR08-BV-TC01`: `API=200 | orders=0->1 | latest_total=30000000 | cart_after=1_rows`

### Nguyên nhân gốc
- `frontend-web/src/pages/Checkout.jsx` (dòng 8, 40–66): Component đã destructure hàm `clearCart` từ `useCart()` ở dòng 8 (`const { cart, cartTotal, clearCart } = useCart();`) nhưng trong `handleCheckout()` sau khi `axios.post('/api/checkout', ...)` thành công lại **bỏ quên không gọi `clearCart()`**, chỉ gọi `setSuccess(true)`.
- `backend/server.js` (dòng 301–313): Handler `POST /api/checkout` phía Backend cũng không có lệnh xóa `userCarts[userId] = []` sau khi chèn đơn hàng vào bảng `orders`.

### Bằng chứng ảnh chụp (Playwright)
![BUG-09 — Trang /cart vẫn còn nguyên sản phẩm sau khi lần thanh toán thứ 1 đã thành công](./bugs/evidence/FR08/FR08_BUG005_BV-TC01_cart_not_cleared.png)

*(Tệp ảnh local: `bugs/evidence/FR08/FR08_BUG005_BV-TC01_cart_not_cleared.png`, `bugs/evidence/FR08/FR08_BUG005_EP-TC20_duplicate_checkout.png`)*

- **Liên kết GitHub Issue:** https://github.com/HuynhDucThinh/Software-Testing-HW04/issues/9

---

## BUG-10 — [HW04][FR-08] Hệ thống cho phép thanh toán và tạo đơn hàng rỗng (0₫) khi giỏ hàng không có sản phẩm nào

### Thông tin chung
- **Feature:** `FR-08` — Thanh toán (Checkout – Web User)
- **Test Case liên quan (bug chính):** `FR08-EP-TC06`
- **Mức độ nghiêm trọng (Severity):** `Medium`
- **Mức độ ưu tiên (Priority):** `Medium`
- **Thành phần:** Trang `http://localhost:5173/checkout` (`frontend-web/src/pages/Checkout.jsx`) và API `POST /api/checkout` (`backend/server.js`)
- **Môi trường tái hiện (HW04):** Windows 11, Playwright 1.66.0 — tái hiện 3/3 trình duyệt:
  - Chromium (`reports/FR08_chromium_20261213T220831/`)
  - Firefox (`reports/FR08_firefox_20261213T220905/`)
  - WebKit (`reports/FR08_webkit_20261213T221024/`)
- **Yêu cầu liên quan:** `README.md` FR-07 (dòng 100) & FR-08 (dòng 105–106): giỏ hàng phải có sản phẩm đặt mua mới được tiến hành thanh toán; giả định `Q3` kế thừa từ HW02 (từ chối `4xx`, không tạo đơn hàng rỗng).
- **Đối chiếu HW02:** Hồi quy từ `BUG-006` (nội dung kế thừa từ báo cáo HW02 của sinh viên `23120199`)

### Các bước tái hiện
1. Đăng nhập tài khoản người dùng mới chưa thêm bất kỳ sản phẩm nào vào giỏ (`0` sản phẩm).
2. Mở trang `http://localhost:5173/checkout` trên trình duyệt.
3. Quan sát danh sách sản phẩm trống (`0` dòng), tổng thanh toán `0 ₫` nhưng nút **"Xác Nhận Thanh Toán"** vẫn bật sáng; bấm **"Xác Nhận Thanh Toán"** và kiểm tra `GET /api/orders/my-orders`.

### Kết quả mong đợi (theo đặc tả)
- Khi giỏ hàng rỗng (`0` sản phẩm), giao diện `/checkout` phải chuyển hướng về giỏ hàng hoặc vô hiệu hóa nút đặt hàng, đồng thời Backend phải từ chối request bằng mã `HTTP 400 Bad Request` và không tạo bản ghi đơn hàng rỗng trong CSDL.

### Kết quả thực tế
- Trên cả 3 trình duyệt, trang `/checkout` vẫn cho bấm **"Xác Nhận Thanh Toán"** khi danh sách sản phẩm rỗng, gửi `items: [], total_amount: 0` lên Backend.
- Backend trả về `HTTP 200 OK`, giao diện hiện *"Thanh toán thành công!"* và CSDL sinh ra một đơn hàng rác có `total_amount = 0`, `status = 'pending'`.

**Assertion Fail:**
`Error: POST /api/checkout với giỏ hàng rỗng (0 sản phẩm) phải bị từ chối HTTP 4xx (khuyến nghị 400 theo Q3)`

**Quan sát thực tế:**
`API=200 | orders=0->1 | latest_total=0 | cart_after=0_items | dialog="(none)" | url=http://localhost:5173/checkout`

### Nguyên nhân gốc
- `frontend-web/src/pages/Checkout.jsx` (dòng 40–66, 142–148): Không kiểm tra `cart.length === 0` khi render hoặc trong `handleCheckout()`, và nút submit chỉ có `disabled={loading}` thay vì `disabled={loading || cart.length === 0}`.
- `backend/server.js` (dòng 301–313): Handler `POST /api/checkout` không kiểm tra số lượng sản phẩm trong giỏ hàng (`items` / `userCarts[userId]`) trước khi chạy `INSERT INTO orders`.

### Bằng chứng ảnh chụp (Playwright)
![BUG-10 — Form /checkout rỗng 0 sản phẩm nhưng vẫn bật nút Xác Nhận Thanh Toán và tạo đơn 0 đồng](./bugs/evidence/FR08/FR08_BUG006_EP-TC06_empty_cart_checkout.png)

*(Tệp ảnh local: `bugs/evidence/FR08/FR08_BUG006_EP-TC06_empty_cart_checkout.png`)*

- **Liên kết GitHub Issue:** https://github.com/HuynhDucThinh/Software-Testing-HW04/issues/10

---

## BUG-11 — [HW04][FR-08] Giao diện `/checkout` không chặn khách chưa đăng nhập, thiếu hoàn toàn trường Địa chỉ giao hàng, sai định dạng tiền tệ và sai màu nút đặt hàng

### Thông tin chung
- **Feature:** `FR-08` — Thanh toán (Checkout – Web User)
- **Test Case liên quan (bug chính):** `FR08-EP-TC21`, `FR08-EP-TC22`, `FR08-EP-TC30`, `FR08-EP-TC31`
- **Mức độ nghiêm trọng (Severity):** `Major (High)` (UI/UX & Access Control trên Route)
- **Mức độ ưu tiên (Priority):** `High`
- **Thành phần:** Giao diện Web `http://localhost:5173/checkout` (`frontend-web/src/pages/Checkout.jsx`, `frontend-web/src/App.jsx`) và API `POST /api/checkout` (`backend/server.js`)
- **Môi trường tái hiện (HW04):** Windows 11, Playwright 1.66.0 — tái hiện 3/3 trình duyệt:
  - Chromium (`reports/FR08_chromium_20261213T220831/`)
  - Firefox (`reports/FR08_firefox_20261213T220905/`)
  - WebKit (`reports/FR08_webkit_20261213T221024/`)
- **Yêu cầu liên quan:** `README.md` FR-08 (dòng 104: chỉ người dùng đã đăng nhập mới tiến hành thanh toán được), FR-18/FR-22 & `api_specification.md` mục 4.3 (`shipping_address` bắt buộc), FR-21 (dòng 245: nút hành động tích cực màu xanh dương; dòng 246: đơn vị tiền luôn dùng ký hiệu `₫` và phân cách hàng nghìn).
- **Đối chiếu HW02:** Hồi quy từ `BUG-008` (nội dung kế thừa từ báo cáo HW02 của sinh viên `23120199`)

### Các bước tái hiện
1. Mở trình duyệt ở trạng thái chưa đăng nhập (không có `token` trong `localStorage`) và truy cập thẳng `http://localhost:5173/checkout` (`FR08-EP-TC21`).
2. Đăng nhập người dùng hợp lệ, thêm sản phẩm `#1 iPhone 15 Pro Max` (`30,000,000`₫) vào giỏ rồi chuyển sang `/checkout`.
3. Kiểm tra sự hiện diện của ô nhập **Địa chỉ giao hàng** (`FR08-EP-TC22`), định dạng hiển thị tiền tệ ở mục tổng tiền (`FR08-EP-TC30`) và màu nền `backgroundColor` của nút **"Xác Nhận Thanh Toán"** (`FR08-EP-TC31`).

### Kết quả mong đợi (theo đặc tả)
- Khách chưa đăng nhập mở thẳng `/checkout` phải bị chặn hoặc chuyển hướng về `/login`, không hiển thị form và nút đặt hàng.
- Form `/checkout` phải có trường nhập **Địa chỉ giao hàng** bắt buộc để gửi `shipping_address` lên Backend.
- Tất cả các vị trí hiển thị tiền tệ trên trang đều dùng thống nhất ký hiệu `₫` kèm dấu phân cách hàng nghìn (`.` hoặc `,`).
- Nút xác nhận đặt hàng dùng màu nền xanh dương (`B > R` và `B > G`) theo `FR-21`.

### Kết quả thực tế
- Khách chưa đăng nhập mở thẳng `/checkout` không bị chuyển hướng về `/login`, vẫn thấy toàn bộ form **"Xác Nhận Đơn Hàng"** và nút **"Xác Nhận Thanh Toán"** (`confirm_button_visible=true`).
- Form `/checkout` **thiếu hoàn toàn trường nhập Địa chỉ giao hàng** (`address_inputs=0`), khiến payload gửi lên `POST /api/checkout` không có `shipping_address` và Backend vẫn lưu `shipping_address = null`.
- Mục tổng tiền trên form dùng nhãn `"Tổng tiền thanh toán (VND):"` và hiển thị số nguyên thô `"30000000"` không có dấu phân cách hàng nghìn lẫn ký hiệu `₫`.
- Nút **"Xác Nhận Thanh Toán"** dùng màu nền xanh lá cây `rgb(22, 163, 74)` (`bg-green-600`) thay vì xanh dương.

**Assertion Fail:**
- `FR08-EP-TC21`: `Error: Khách chưa đăng nhập mở thẳng /checkout phải được chuyển hướng về /login (FR-08 dòng 104)`
- `FR08-EP-TC22`: `Error: Form /checkout phải có trường nhập Địa chỉ giao hàng (shipping_address)`
- `FR08-EP-TC30`: `Error: Mục Tổng tiền thanh toán trên form phải hiển thị định dạng phân cách hàng nghìn kèm ký hiệu ₫ (không hiển thị số thô / nhãn VND)`
- `FR08-EP-TC31`: `Error: Nút xác nhận đặt hàng phải có màu nền xanh dương (B > R và B > G theo FR-21 dòng 245)`

### Nguyên nhân gốc
- `frontend-web/src/App.jsx` (dòng 58) & `Checkout.jsx`: Route `<Route path="/checkout" element={<Checkout />} />` không bọc `ProtectedRoute` kiểm tra `user`/`token`.
- `frontend-web/src/pages/Checkout.jsx` (dòng 78–149): Không khai báo state hay thẻ `<input>` cho `shipping_address`; dùng nhãn `(VND)` kèm `<input type="number">` hiển thị số thô; gắn class `bg-green-600` cho nút submit.
- `backend/server.js` (dòng 301–313): Không kiểm tra tính bắt buộc của `shipping_address` trước khi tạo đơn.

### Bằng chứng ảnh chụp (Playwright)
![BUG-11 — Khách chưa đăng nhập vẫn mở thẳng được trang /checkout và thấy nút đặt hàng (FR08-EP-TC21)](./bugs/evidence/FR08/FR08_BUG008_EP-TC21_unauth_checkout.png)

![BUG-11 — Form /checkout thiếu ô địa chỉ, dùng số thô VND và nút đặt hàng màu xanh lá (FR08-EP-TC31)](./bugs/evidence/FR08/FR08_BUG008_EP-TC31_green_submit_and_currency.png)

*(Tệp ảnh local: `bugs/evidence/FR08/FR08_BUG008_EP-TC21_unauth_checkout.png`, `bugs/evidence/FR08/FR08_BUG008_EP-TC31_green_submit_and_currency.png`)*

- **Liên kết GitHub Issue:** https://github.com/HuynhDucThinh/Software-Testing-HW04/issues/11

---

