# Lựa chọn Test Cases Tự động hóa Web UI — `FR-03` (Quên mật khẩu & Đặt lại mật khẩu)

- **Nguồn đối chiếu:** `appendix/hw02_baseline_tcs.json` (trích từ 45 TC `FR-03` của HW02 — MSSV `23120199`).
- **Tệp dữ liệu Data-Driven:** `data/FR03.json` (**15 Test Cases**, vượt mức tối thiểu ≥ 12 TC của đề bài).
- **Cơ chế cô lập dữ liệu:** Mỗi TC tạo một tài khoản độc lập qua `freshUser()` (`POST /api/register`) để các thao tác xin OTP / đặt lại mật khẩu hoàn toàn không làm biến đổi tài khoản `test@eshop.com` hay ảnh hưởng lẫn nhau.
- **Trạng thái duyệt:** `SV đã duyệt` (2026-12-12) — sau khi sinh viên yêu cầu sửa N1–N3, N5–N7 so với bản AI đề xuất ban đầu (`appendix/ai-outputs/FR03/step1/`).

---

## 1. Thống kê phân bố 15 Test Cases đã chọn

| Phân loại | Số lượng | Danh sách mã TC |
|---|---:|---|
| **Positive** | 4 | `FR03-EP-TC01`, `FR03-EP-TC02`, `FR03-EP-TC29`, `FR03-EP-TC31` |
| **Negative** | 7 | `FR03-EP-TC04`, `FR03-EP-TC05`, `FR03-EP-TC30`, `FR03-EP-TC22`, `FR03-EP-TC09`, `FR03-EP-TC10`, `FR03-EP-TC16` |
| **Boundary (BVA)** | 3 | `FR03-BV-TC02` (7 ký tự — `LB-1`), `FR03-BV-TC03` (8 ký tự — `LB`), `FR03-BV-TC06` (128 ký tự — `UB`) |
| **Edge (EG)** | 1 | `FR03-SR-TC04` (Email viết IN HOA ở Bước 1) |
| **Tổng cộng** | **15** | **6 ca từng Pass ở HW02 + 9 ca từng Fail ở HW02** |

> Quy ước phân loại: dữ liệu vào thuộc lớp hợp lệ → **Positive**; có ít nhất một giá trị thuộc lớp không hợp lệ → **Negative**; điểm biên BVA → **Boundary**; ca đoán lỗi từ thói quen người dùng → **Edge**. Các ca kiểm tra thuộc tính giao diện (EP-TC29, EP-TC31) dùng dữ liệu hợp lệ nên xếp Positive.
>
> Mã bug `BUG-003` của EP-TC02/22/29/30/31 lấy theo HW02 Main_Report mục 3.3 (bảng 3.1 của HW02 chỉ ghi "Lỗi UI").

---

## 2. Bảng chi tiết 15 Test Cases được chọn vào `data/FR03.json`

| # | Mã TC (`tc_id`) | Loại | Kỹ thuật | KQ HW02 | Bug HW02 | Mô tả & Oracle giao diện Web (`ui_oracle`) | Lý do chọn |
|---:|---|---|---|---|---|---|---|
| 1 | `FR03-EP-TC01` | Positive | EP | Fail | `BUG-001` | Bước 1 nhập email hợp lệ → sang Bước 2; mã OTP hiển thị trên banner xanh và response phải khớp **6 chữ số** (`^\d{6}$`). | Kiểm tra quy tắc sinh và hiển thị OTP 6 số ngay tại Bước 1. |
| 2 | `FR03-EP-TC02` | Positive | EP | Fail | `BUG-001, BUG-003` | Luồng UI hợp lệ E2E (`NewPass123!`): chỉ báo `Bước 1 / 2` → `Bước 2 / 2`, OTP 6 số, đủ ô *Xác nhận mật khẩu*, đổi thành công về `/login`, mật khẩu mới đăng nhập `200` / cũ `401`. | Kịch bản E2E cốt lõi kiểm tra trọn luồng giao diện và trạng thái CSDL. |
| 3 | `FR03-EP-TC04` | Negative | EP | Pass | — | Bước 1 để trống ô Email (`""`) → HTML5 `required` chặn submit, không gửi `POST /api/forgot-password`, giữ nguyên Bước 1. | Ca đối chứng Pass cho kiểm tra bắt buộc nhập Email trên trình duyệt. |
| 4 | `FR03-EP-TC05` | Negative | EP | Pass | — | Bước 1 nhập Email chưa đăng ký (`nobody.unregistered@eshop.com`) → API trả 4xx, UI hiện thông báo lỗi, không chuyển sang Bước 2. | Ca đối chứng Pass khi yêu cầu OTP cho tài khoản không tồn tại. |
| 5 | `FR03-EP-TC30` | Negative | EP | Fail | `BUG-003` | Ô Email dùng `type="email"`; khi nhập `testeshop.com` trình duyệt kích hoạt HTML5 validation (`validity.valid === false`) và chặn gửi request. | Kiểm tra thuộc tính DOM `type="email"`. **Giả định:** yêu cầu này lấy từ FR-02 (README dòng 44), phần FR-03 không ghi trực tiếp — kế thừa giả định HW02. |
| 6 | `FR03-EP-TC29` | Positive | EP | Fail | `BUG-003` | Hiển thị rõ chỉ báo tiến trình `Bước 1 / 2`, nút/link `Quay lại đăng nhập` **bên trong khung form** ở Bước 1 (không tính link "Đăng nhập" trên thanh menu), và chỉ báo `Bước 2 / 2` khi sang Bước 2. | Kiểm tra yêu cầu điều hướng & Step Indicator của đặc tả `FR-03` (dòng 52–53). |
| 7 | `FR03-EP-TC31` | Positive | EP | Fail | `BUG-003` | Tại Bước 2, cả hai ô *Mật khẩu mới* và *Xác nhận mật khẩu* đều tồn tại trên DOM và có `type="password"`. | Kiểm tra cấu trúc form Bước 2 (ô xác nhận: README dòng 57). **Giả định:** `type="password"` cho cả hai ô kế thừa HW02. |
| 8 | `FR03-EP-TC22` | Negative | EP | Fail | `BUG-003` | Bước 2 nhập *Mật khẩu mới* (`NewPass123!`) khác *Xác nhận mật khẩu* (`MismatchPass999!`) → báo lỗi không khớp, không đổi mật khẩu (`OC-NO`). | Kiểm tra ràng buộc khớp 2 trường mật khẩu trên giao diện Bước 2. |
| 9 | `FR03-EP-TC09` | Negative | EP | Pass | — | Bước 2 nhập OTP bị sửa sai chữ số cuối + mật khẩu `New Pass123` → request được gửi, hệ thống từ chối (4xx), hiện thông báo lỗi OTP, mật khẩu cũ vẫn đăng nhập `200`. | Kiểm tra xác thực OTP sai giá trị. **Giả định:** dùng mật khẩu lọt qua kiểm tra phía giao diện để chỉ còn biến OTP; dùng mật khẩu đúng đặc tả thì request bị chặn ở trình duyệt, OTP không được kiểm (Pass giả). |
| 10 | `FR03-EP-TC10` | Negative | EP | Pass | — | Bước 2 để trống ô OTP (`""`) → HTML5 `required` chặn submit, không gửi `POST /api/reset-password`, mật khẩu cũ vẫn đăng nhập `200`. | Ca đối chứng Pass cho ràng buộc bắt buộc nhập mã OTP. |
| 11 | `FR03-EP-TC16` | Negative | EP | Fail | `BUG-002` | Bước 2 nhập OTP thật + mật khẩu thiếu chữ hoa (`newpass123!`) → từ chối đổi mật khẩu, báo lỗi, mật khẩu cũ vẫn đăng nhập `200`. | Đại diện kiểm tra quy tắc độ mạnh mật khẩu mới trên giao diện Web. |
| 12 | `FR03-BV-TC02` | Boundary | BVA | Fail | `BUG-002` | Biên dưới không hợp lệ `LB-1 = 7` ký tự (`Abcde1!`) với OTP thật → từ chối đổi mật khẩu, báo lỗi, mật khẩu cũ vẫn đăng nhập `200`. | Cặp biên sát cận dưới phía từ chối (`7` ký tự) đi đôi với `BV-TC03`. |
| 13 | `FR03-BV-TC03` | Boundary | BVA | Pass | — | Biên dưới hợp lệ `LB = 8` ký tự (`Abcdef1!`) với OTP thật → đổi thành công về `/login`, mật khẩu mới đăng nhập `200` / cũ `401`. | Cặp biên sát cận dưới phía chấp nhận (`8` ký tự) — kiểm chứng tính đồng nhất giữa regex UI và API. |
| 14 | `FR03-BV-TC06` | Boundary | BVA | Pass | — | Biên trên hợp lệ `UB = 128` ký tự (`Aa1!` + 124 chữ `a`) với OTP thật → đổi thành công về `/login`, đăng nhập mật khẩu mới `200`. | Kiểm tra khả năng nhận chuỗi biên dài hợp lệ trên ô input Web và hoàn tất đổi mật khẩu. |
| 15 | `FR03-SR-TC04` | Edge | EG | Fail | — (Q6) | Nhập Email đã đăng ký nhưng viết IN HOA toàn bộ ở Bước 1 → xin OTP và hoàn tất đổi mật khẩu ở Bước 2 thành công. **Giả định (HW02 Q6):** đặc tả không quy định email phân biệt hoa/thường; nếu Fail chỉ ghi nhận câu hỏi mở, không lập bug. | Edge case thực tế về chuẩn hóa chữ hoa/thường khi người dùng gõ Email trên UI. |

---

## 3. Các giả định giao diện (`assumptions`) cần Sinh viên duyệt

Trong `data/FR03.json`, các chuỗi đối chiếu giao diện không nêu nguyên văn từng chữ trong cột `expected_hw02` được tách riêng vào khối `assumptions`:
- `route_forgot_password`: `"/forgot-password"`, `route_login`: `"/login"`
- `form_container_heading`: `"Quên Mật Khẩu"` (phạm vi tìm phần tử của form)
- `step1_indicator_regex`: `"Bước\\s*1\\s*/\\s*2"`, `step2_indicator_regex`: `"Bước\\s*2\\s*/\\s*2"` (theo ví dụ đặc tả README dòng 52)
- `back_to_login_text_regex`: `"Quay lại đăng nhập"` (theo đặc tả README dòng 53) — chỉ tìm trong khung form; không tính link "Đăng nhập" trên thanh menu và nút "← Quay lại" (về Bước 1)
- `otp_banner_prefix`: `"Mã OTP của bạn là:"`
- `success_dialog_keyword`: `"Đổi mật khẩu thành công"`
- `error_dialog_keywords`: `["Lỗi", "Mật khẩu quá yếu", "Mã OTP không đúng"]`

---

## 4. Lý do loại trừ / không tự động hóa Web UI cho 30 TC còn lại của HW02

| Nhóm / Mã TC HW02 | Số lượng | Lý do không đưa vào kịch bản Web UI (`FR03.spec.ts`) |
|---|---:|---|
| `EP-TC11`, `EP-TC13`, `EP-TC24`, `EP-TC25`, `EP-TC26` | 5 | **Không thể thao tác qua Web UI:** Form Bước 2 trên Web (`ForgotPassword.jsx`) không có ô nhập lại Email (giữ biến `email` trong React state từ Bước 1), nên không thể gửi `email` Bước 2 rỗng / sai định dạng / khác `email` Bước 1 qua thao tác người dùng chuẩn trên giao diện. Chỉ kiểm thử được ở tầng API. |
| `SR-TC01` | 1 | **Blocked do cơ chế sinh OTP của SUT:** Backend sinh `Math.floor(1000 + Math.random() * 9000)` luôn nằm trong `[1000..9999]`, không bao giờ sinh mã OTP bắt đầu bằng chữ số `0` qua giao diện người dùng. |
| `OB-TC01` | 1 | **Kiểm định lấy mẫu lặp API (20 mẫu liên tiếp):** Đã được đại diện kiểm tra trực tiếp định dạng 6 chữ số trên UI thông qua `FR03-EP-TC01` và `FR03-EP-TC02`. |
| `EP-TC03` | 1 | Trùng thao tác nhập `testeshop.com` trên Bước 1 với `FR03-EP-TC30` (trên Web UI, đặc tả yêu cầu chặn ngay bằng `type="email"` HTML5 validation). |
| `EP-TC06`, `EP-TC07`, `EP-TC08`, `EP-TC28`, `BV-TC08`, `BV-TC09` | 6 | Cùng lớp tương đương / biên mã OTP không hợp lệ ở Bước 2 với `FR03-EP-TC09` (OTP sai) và `FR03-EP-TC10` (OTP rỗng). |
| `EP-TC12`, `SR-TC02` | 2 | Kịch bản vòng đời token đa phiên (dùng lại OTP đã tiêu hủy hoặc xin OTP lần 2 đè lần 1) — thuộc kiểm thử trạng thái token backend, đã kiểm ở bộ API HW02. |
| `EP-TC14`, `EP-TC15`, `EP-TC17`, `EP-TC18`, `EP-TC19`, `EP-TC20`, `EP-TC21`, `EP-TC27`, `BV-TC07` | 9 | Cùng nhóm vi phạm độ mạnh / độ dài mật khẩu mới với `FR03-EP-TC16` (thiếu chữ hoa) và `FR03-BV-TC02` (7 ký tự). Giữ đại diện gọn và sắc để tránh trùng lặp triệu chứng lỗi. |
| `EP-TC23` | 1 | Cùng nguyên nhân gốc thiếu hoàn toàn ô *Xác nhận mật khẩu* trên DOM với `FR03-EP-TC22` và `FR03-EP-TC31`. |
| `BV-TC01`, `BV-TC04`, `BV-TC05`, `SR-TC03` | 4 | Các điểm danh định / cận trong (`9`, `127` ký tự, mật khẩu có khoảng trắng) trùng luồng chấp nhận với `FR03-EP-TC02`, `FR03-BV-TC03` (`8` ký tự) và `FR03-BV-TC06` (`128` ký tự). |
