# Danh sách Test Cases không tự động hóa trên Web Admin UI — `FR-14`

Theo yêu cầu mục §6 đề bài HW04, bảng dưới đây ghi nhận các Test Cases của `FR-14` từ HW02 (32 / 50 TC) không đưa vào kịch bản tự động hóa giao diện Web Admin (`tests/FR14.spec.ts`) và lý do kỹ thuật cụ thể.

> **Cập nhật đợt 2:** `BV-TC02` (tên 2 ký tự), `BV-TC03` (tên 254 ký tự) và `SR-TC03` (SQL Injection qua ô tên) trước đây xếp "trùng lớp" đã được đưa vào `data/FR14.json` (tổng 18 TC), dùng lại flow `add_category_expect_accept`. Các dòng mới có `ui_oracle_status = "AI suy ra – chờ SV duyệt"` cho tới khi sinh viên duyệt.

## 1. Các TC không thể tự động hóa qua thao tác Web Admin UI (17 TC)

| Mã TC HW02 | Số lượng | Lý do không thể tự động hóa qua Web Admin UI | Cách kiểm chứng thay thế |
|---|---:|---|---|
| `EP-TC04`, `EP-TC10`, `EP-TC25`, `EP-TC26`, `EP-TC27` | 5 | **Không có giao diện Sửa (`PUT`):** Đặc tả `FR-14` (dòng 188: *"Admin có thể Thêm / Xem / Xóa danh mục"*) và `frontend-admin/src/App.jsx` chỉ cài đặt Xem, Thêm và Xóa, hoàn toàn không có nút hay form Sửa danh mục trên giao diện. | Đã kiểm thử tự động ở tầng API `PUT /api/categories/:id` trong HW02 (`run_fr14.js`). |
| `EP-TC05`, `EP-TC06`, `EP-TC07`, `EP-TC12`, `EP-TC15`, `EP-TC16` | 6 | **Thuần giao thức HTTP / JSON Payload:** Kiểm tra thiếu header `Authorization`, sai tiền tố `Bearer`, hoặc truyền JSON không phải chuỗi (`{}` thiếu khóa, số `12345`, `null`). Ô `<input type="text">` trên trình duyệt luôn gửi kiểu chuỗi `string`. | Bộ kiểm thử API HW02 (`run_fr14.js`). |
| `EP-TC19`, `EP-TC20`, `EP-TC21`, `EP-TC22`, `EP-TC24`, `BV-TC10` | 6 | **Không có nút thao tác cho ID không tồn tại trên bảng UI:** Bảng danh mục chỉ render nút `"Xóa"` cho các dòng đang tồn tại trong mảng `categories`, nên không thể thao tác UI để gửi `DELETE` với ID `999999`, `0`, `-5`, `"abc"` hay bấm xóa lần 2 trên dòng đã biến mất. | Bộ kiểm thử API HW02 (`run_fr14.js`). |

## 2. Các TC chưa tự động hóa vì lý do khác (15 TC)

| Mã TC HW02 | Số lượng | Lý do | Cách kiểm chứng thay thế |
|---|---:|---|---|
| `EP-TC01`, `EP-TC02`, `EP-TC03` | 3 | Ba bước Xem / Thêm / Xóa riêng lẻ được thực hiện liền trong một luồng E2E của `FR14-EP-TC29` với cùng dữ liệu; tách ra 3 test sẽ chạy lặp cùng thao tác UI. | `FR14-EP-TC29`. |
| `EP-TC08`, `EP-TC09` | 2 | Web Admin chặn toàn bộ màn hình theo vai trò ở lớp giao diện (hoặc không chặn – `BUG-04`), nên POST/DELETE bằng token `role="user"` qua UI cùng một điểm kiểm tra với `FR14-EP-TC28`; kiểm riêng từng phương thức HTTP thuộc tầng API. | `FR14-EP-TC28` + API HW02. |
| `EP-TC11` | 1 | Đầu vào trùng hoàn toàn với `FR14-EP-TC31` (tên rỗng `""`). | `FR14-EP-TC31`. |
| `EP-TC14` | 1 | Tên 300 ký tự cùng phân vùng vượt cận trên với `FR14-BV-TC05` (256 ký tự) và cùng phụ thuộc câu hỏi mở `Q1/Q8`; thêm vào chỉ tăng số ca Fail chờ làm rõ đặc tả. | `FR14-BV-TC05`. |
| `EP-TC32`, `EP-TC34` | 2 | Cần thêm nhánh flow đo vị trí thông báo lỗi, đếm `<h1>` và kiểm ngôn ngữ giao diện; cùng nhóm quy chuẩn UI `BUG-07` đã có `FR14-EP-TC30`, `FR14-EP-TC33`, `FR14-OB-TC01`. | Kiểm tra thủ công ở HW02. |
| `BV-TC06`, `BV-TC07`, `BV-TC08`, `BV-TC09` | 4 | Cần fixture riêng `P_BVA_ID` gồm 5 danh mục ID `1..5` không có sản phẩm; harness hiện dùng seed 3 danh mục có sản phẩm tham chiếu, nên cần viết thêm bước dựng dữ liệu trước khi xoá theo biên ID. | Bộ kiểm thử API HW02 (`run_fr14.js`). |
| `SR-TC04` | 1 | Gửi 2 request tạo danh mục đồng thời ở tầng mạng; người dùng thao tác UI chỉ tạo được request tuần tự. | Bộ kiểm thử API HW02. |
| `SR-TC05` | 1 | Kiểm tra toàn vẹn liên bảng `products` → `categories` đã được `FR14-EP-TC23` ghi nhận qua annotation `orphanedProductsWithCategoryId1`. | `FR14-EP-TC23`. |

## 3. Lưu ý về ca Fail nhưng không lập Bug trong bộ đã tự động hóa

- **`FR14-BV-TC05` (Tên dài 256 ký tự):** Fail theo giả định cận trên `255` ký tự (`Q1/Q8` kế thừa HW02) do đặc tả `FR-14` không quy định trực tiếp độ dài tối đa → ghi nhận là **Câu hỏi mở (`Q1/Q8`)**, không lập Bug Report.
