# Danh sách Test Cases không tự động hóa trên Web UI — `FR-03`

Theo yêu cầu mục §6 đề bài HW04, bảng dưới đây ghi nhận các Test Cases của `FR-03` từ HW02 (13 / 45 TC) không đưa vào kịch bản tự động hóa giao diện Web (`tests/FR03.spec.ts`) và lý do kỹ thuật cụ thể.

> **Cập nhật đợt 2:** 17 TC trước đây xếp "trùng lớp tương đương" đã được đưa vào `data/FR03.json` (tổng 32 TC) vì với Data-Driven chỉ cần thêm dòng dữ liệu, không cần nhánh kịch bản mới: `EP-TC03`, `EP-TC06`, `EP-TC07`, `EP-TC08`, `EP-TC28`, `BV-TC08`, `BV-TC09` (OTP sai), `EP-TC14`, `EP-TC15`, `EP-TC17`, `EP-TC18`, `EP-TC19`, `EP-TC20`, `EP-TC27`, `BV-TC07` (mật khẩu không hợp lệ), `BV-TC04`, `BV-TC05` (biên hợp lệ 9 / 127 ký tự). Các dòng mới có `ui_oracle_status = "AI suy ra – chờ SV duyệt"` cho tới khi sinh viên duyệt.

## 1. Các TC không thể tự động hóa qua thao tác Web UI (7 TC)

| Mã TC HW02 | Số lượng | Lý do không thể tự động hóa qua Web UI | Cách kiểm chứng thay thế |
|---|---:|---|---|
| `EP-TC11`, `EP-TC13`, `EP-TC24`, `EP-TC25`, `EP-TC26` | 5 | Form Bước 2 trên `ForgotPassword.jsx` không có ô nhập lại Email (lấy trực tiếp biến `email` trong React state từ Bước 1), nên người dùng không thể nhập email rỗng / sai định dạng / khác email Bước 1 ở Bước 2 qua giao diện Web. | Đã kiểm thử tự động ở tầng HTTP API trong HW02 (`run_fr03.js`). |
| `SR-TC01` | 1 | **Blocked do SUT:** Backend dùng `Math.floor(1000 + Math.random() * 9000)` chỉ sinh số nguyên trong `[1000..9999]`, không bao giờ sinh mã OTP bắt đầu bằng chữ số `0` qua giao diện người dùng (không seed giả trực tiếp vào DB để tránh lệch thực tế). | Đã ghi nhận trạng thái `Blocked` liên quan `BUG-001` từ HW02. |
| `OB-TC01` | 1 | Kịch bản kiểm định biên đầu ra thống kê yêu cầu gọi liên tiếp 20 mẫu endpoint `/api/forgot-password` để kiểm phân phối độ dài OTP; trên Web UI chỉ cần kiểm đại diện định dạng 6 chữ số qua `FR03-EP-TC01` và `FR03-EP-TC02`. | Bộ kiểm thử API lặp mẫu HW02 (`OB-TC01`). |

## 2. Các TC chưa tự động hóa vì lý do khác (6 TC)

| Mã TC HW02 | Số lượng | Lý do | Cách kiểm chứng thay thế |
|---|---:|---|---|
| `EP-TC12`, `SR-TC02` | 2 | Cần luồng nhiều phiên (dùng lại OTP sau khi đã đổi mật khẩu; xin OTP lần 2 rồi dùng OTP lần 1). Flow `step2_reset_submit` hiện chỉ xin 1 OTP, cần viết nhánh kịch bản mới. | Bộ kiểm thử API HW02 (`run_fr03.js`). |
| `EP-TC21` | 1 | Ô *Mật khẩu mới* có thuộc tính `required`: trình duyệt chặn submit bằng HTML5 validation nên không có `alert()` để flow `step2_reset_submit` đối chiếu; cần nhánh riêng kiểm `validity.valueMissing` tương tự `step2_empty_otp`. | Bộ kiểm thử API HW02. |
| `EP-TC23` | 1 | Form Bước 2 không có ô *Xác nhận mật khẩu* trên DOM (`BUG-02`), nên không thể để trống ô này; triệu chứng đã được `FR03-EP-TC22` và `FR03-EP-TC31` ghi nhận. | `FR03-EP-TC22`, `FR03-EP-TC31`. |
| `BV-TC01` | 1 | Đầu vào trùng hoàn toàn với `FR03-EP-TC02` (OTP thật + `NewPass123!`), thêm vào chỉ tạo bản chạy lặp cùng dữ liệu. | `FR03-EP-TC02`. |
| `SR-TC03` | 1 | Oracle của HW02 là "nhất quán: (2xx và OC-OK) hoặc (4xx và OC-NO)", không cố định một kết quả; trên UI mật khẩu `New Pass123!` luôn bị regex client chặn vì có `!` (`BUG-03`), nên không phân biệt được với `FR03-BV-TC03`. | `FR03-BV-TC03`. |

## 3. Lưu ý về ca Fail nhưng không lập Bug trong bộ đã tự động hóa

- **`FR03-SR-TC04` (Email viết IN HOA ở Bước 1):** Kết quả trên cả 3 trình duyệt là `Fail` (`POST /api/forgot-password` trả `404`), nhưng theo HW02 mục `Q6`, đặc tả `README.md` không quy định email có phân biệt hoa/thường hay không → ghi nhận là **Câu hỏi mở (Open Question)**, không mở Bug Report.
