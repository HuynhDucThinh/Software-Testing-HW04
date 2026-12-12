# Danh sách Test Cases không tự động hóa trên Web Admin UI — `FR-14`

Theo yêu cầu mục §6 đề bài HW04, bảng dưới đây ghi nhận các Test Cases của `FR-14` từ HW02 (35 / 50 TC) không đưa vào kịch bản tự động hóa giao diện Web Admin (`tests/FR14.spec.ts`) và lý do kỹ thuật cụ thể.

## 1. Các TC không thể tự động hóa qua thao tác Web Admin UI (17 TC)

| Mã TC HW02 | Số lượng | Lý do không thể tự động hóa qua Web Admin UI | Cách kiểm chứng thay thế |
|---|---:|---|---|
| `EP-TC04`, `EP-TC10`, `EP-TC25`, `EP-TC26`, `EP-TC27` | 5 | **Không có giao diện Sửa (`PUT`):** Đặc tả `FR-14` (dòng 188: *"Admin có thể Thêm / Xem / Xóa danh mục"*) và `frontend-admin/src/App.jsx` chỉ cài đặt Xem, Thêm và Xóa, hoàn toàn không có nút hay form Sửa danh mục trên giao diện. | Đã kiểm thử tự động ở tầng API `PUT /api/categories/:id` trong HW02 (`run_fr14.js`). |
| `EP-TC05`, `EP-TC06`, `EP-TC07`, `EP-TC12`, `EP-TC15`, `EP-TC16` | 6 | **Thuần giao thức HTTP / JSON Payload:** Kiểm tra thiếu header `Authorization`, sai tiền tố `Bearer`, hoặc truyền JSON không phải chuỗi (`{}` thiếu khóa, số `12345`, `null`). Ô `<input type="text">` trên trình duyệt luôn gửi kiểu chuỗi `string`. | Bộ kiểm thử API HW02 (`run_fr14.js`). |
| `EP-TC19`, `EP-TC20`, `EP-TC21`, `EP-TC22`, `EP-TC24`, `BV-TC10` | 6 | **Không có nút thao tác cho ID không tồn tại trên bảng UI:** Bảng danh mục chỉ render nút `"Xóa"` cho các dòng đang tồn tại trong mảng `categories`, nên không thể thao tác UI để gửi `DELETE` với ID `999999`, `0`, `-5`, `"abc"` hay bấm xóa lần 2 trên dòng đã biến mất. | Bộ kiểm thử API HW02 (`run_fr14.js`). |

## 2. Các TC trùng lớp tương đương / triệu chứng đã có đại diện trong 15 TC (18 TC)

| Nhóm / Mã TC HW02 | Số lượng | TC đại diện trong `FR14.spec.ts` | Lý do chọn đại diện |
|---|---:|---|---|
| `EP-TC01`, `EP-TC02`, `EP-TC03` | 3 | `FR14-EP-TC29` | Luồng E2E Thêm → Xem → Xóa trên Web Admin đã bao phủ đủ 3 thao tác cơ bản. |
| `EP-TC08`, `EP-TC09` | 2 | `FR14-EP-TC28` | Kiểm tra phân quyền RBAC trên giao diện Web Admin với token `role="user"`. |
| `EP-TC11`, `EP-TC14` | 2 | `FR14-EP-TC31`, `FR14-BV-TC05` | Trùng đầu vào tên rỗng `""` và vượt biên trên (> 255 ký tự). |
| `EP-TC32`, `EP-TC34` | 2 | `FR14-EP-TC30`, `FR14-EP-TC33`, `FR14-OB-TC01` | Cùng nhóm chuẩn UI/UX (`BUG-013`). |
| `BV-TC02`, `BV-TC03`, `BV-TC06`, `BV-TC07`, `BV-TC08`, `BV-TC09` | 6 | `FR14-BV-TC01`, `FR14-BV-TC04`, `FR14-EP-TC29`, `FR14-OB-TC01` | Các điểm cận trong (`2`, `254` ký tự và xóa tuần tự ID rỗng) đã có điểm biên chính đại diện. |
| `SR-TC03`, `SR-TC04`, `SR-TC05` | 3 | `FR14-EP-TC18`, `FR14-EP-TC23` | Ca mở rộng tầng SQLi / đồng thời song song HTTP / liên bảng API đã có đại diện UI XSS và ràng buộc khóa ngoại. |

## 3. Lưu ý về ca Fail nhưng không lập Bug trong bộ đã tự động hóa

- **`FR14-BV-TC05` (Tên dài 256 ký tự):** Fail theo giả định cận trên `255` ký tự (`Q1/Q8` kế thừa HW02) do đặc tả `FR-14` không quy định trực tiếp độ dài tối đa → ghi nhận là **Câu hỏi mở (`Q1/Q8`)**, không lập Bug Report.
