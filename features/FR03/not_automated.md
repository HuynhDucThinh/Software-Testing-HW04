# Danh sách Test Cases không tự động hóa trên Web UI — `FR-03`

Theo yêu cầu mục §6 đề bài HW04, bảng dưới đây ghi nhận các Test Cases của `FR-03` từ HW02 (30 / 45 TC) không đưa vào kịch bản tự động hóa giao diện Web (`tests/FR03.spec.ts`) và lý do kỹ thuật cụ thể.

## 1. Các TC không thể tự động hóa qua thao tác Web UI (7 TC)

| Mã TC HW02 | Số lượng | Lý do không thể tự động hóa qua Web UI | Cách kiểm chứng thay thế |
|---|---:|---|---|
| `EP-TC11`, `EP-TC13`, `EP-TC24`, `EP-TC25`, `EP-TC26` | 5 | Form Bước 2 trên `ForgotPassword.jsx` không có ô nhập lại Email (lấy trực tiếp biến `email` trong React state từ Bước 1), nên người dùng không thể nhập email rỗng / sai định dạng / khác email Bước 1 ở Bước 2 qua giao diện Web. | Đã kiểm thử tự động ở tầng HTTP API trong HW02 (`run_fr03.js`). |
| `SR-TC01` | 1 | **Blocked do SUT:** Backend dùng `Math.floor(1000 + Math.random() * 9000)` chỉ sinh số nguyên trong `[1000..9999]`, không bao giờ sinh mã OTP bắt đầu bằng chữ số `0` qua giao diện người dùng (không seed giả trực tiếp vào DB để tránh lệch thực tế). | Đã ghi nhận trạng thái `Blocked` liên quan `BUG-001` từ HW02. |
| `OB-TC01` | 1 | Kịch bản kiểm định biên đầu ra thống kê yêu cầu gọi liên tiếp 20 mẫu endpoint `/api/forgot-password` để kiểm phân phối độ dài OTP; trên Web UI chỉ cần kiểm đại diện định dạng 6 chữ số qua `FR03-EP-TC01` và `FR03-EP-TC02`. | Bộ kiểm thử API lặp mẫu HW02 (`OB-TC01`). |

## 2. Các TC không đưa vào bộ 15 TC đại diện vì trùng lớp tương đương / triệu chứng (23 TC)

| Nhóm / Mã TC HW02 | Số lượng | TC đại diện đã tự động hóa trong `FR03.spec.ts` | Lý do chọn đại diện |
|---|---:|---|---|
| `EP-TC03` | 1 | `FR03-EP-TC30` | Cùng đầu vào `testeshop.com` ở Bước 1; `FR03-EP-TC30` kiểm luôn thuộc tính `type="email"` và HTML5 validation. |
| `EP-TC06`, `EP-TC07`, `EP-TC08`, `EP-TC28`, `BV-TC08`, `BV-TC09` | 6 | `FR03-EP-TC09`, `FR03-EP-TC10` | Cùng nhóm OTP không hợp lệ ở Bước 2 (sai giá trị / rỗng / sai độ dài / chứa chữ cái). |
| `EP-TC12`, `SR-TC02` | 2 | `FR03-EP-TC09` | Vòng đời tiêu hủy / ghi đè token đa phiên thuộc tầng trạng thái backend, đã kiểm ổn định ở API HW02. |
| `EP-TC14`, `EP-TC15`, `EP-TC17`, `EP-TC18`, `EP-TC19`, `EP-TC20`, `EP-TC21`, `EP-TC27`, `BV-TC07` | 9 | `FR03-EP-TC16`, `FR03-BV-TC02` | Cùng lớp mật khẩu không đạt yêu cầu độ mạnh / độ dài ở Bước 2; giữ 2 đại diện EP + BVA (`LB-1 = 7`) gọn và rõ. |
| `EP-TC23` | 1 | `FR03-EP-TC22`, `FR03-EP-TC31` | Cùng nguyên nhân gốc thiếu hoàn toàn ô *Xác nhận mật khẩu* trên DOM. |
| `BV-TC01`, `BV-TC04`, `BV-TC05`, `SR-TC03` | 4 | `FR03-EP-TC02`, `FR03-BV-TC03`, `FR03-BV-TC06` | Các điểm danh định và cận trong (`9`, `127` ký tự) cùng luồng chấp nhận với biên dưới `8` và biên trên `128`. |

## 3. Lưu ý về ca Fail nhưng không lập Bug trong bộ đã tự động hóa

- **`FR03-SR-TC04` (Email viết IN HOA ở Bước 1):** Kết quả trên cả 3 trình duyệt là `Fail` (`POST /api/forgot-password` trả `404`), nhưng theo HW02 mục `Q6`, đặc tả `README.md` không quy định email có phân biệt hoa/thường hay không → ghi nhận là **Câu hỏi mở (Open Question)**, không mở Bug Report.
