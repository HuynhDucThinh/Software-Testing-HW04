# Danh sách Test Cases không tự động hóa trên Web UI — `FR-08`

Theo yêu cầu mục §6 đề bài HW04, bảng dưới đây ghi nhận các Test Cases của `FR-08` từ HW02 (28 / 43 TC) không đưa vào kịch bản tự động hóa giao diện Web (`tests/FR08.spec.ts`) và lý do kỹ thuật cụ thể.

## 1. Các TC không thể tự động hóa qua thao tác Web UI (21 TC)

| Mã TC HW02 | Số lượng | Lý do không thể tự động hóa qua Web UI | Cách kiểm chứng thay thế |
|---|---:|---|---|
| `EP-TC07`, `EP-TC08`, `EP-TC09`, `EP-TC10`, `EP-TC11`, `EP-TC12`, `EP-TC25`, `EP-TC26`, `EP-TC32`, `BV-TC02`, `BV-TC03`, `BV-TC04`, `BV-TC05`, `BV-TC06`, `SR-TC03`, `SR-TC04` | 16 | **Blocked trên giao diện Web do `Checkout.jsx` thiếu hoàn toàn trường nhập `shipping_address`:** Trang `/checkout` không render bất kỳ ô `<input>` / `<textarea>` địa chỉ giao hàng nào (lỗi cấu trúc này đã được phát hiện trực tiếp tại `FR08-EP-TC22`), đồng thời ứng dụng Web người dùng (`App.jsx`) cũng không có trang chi tiết đơn hàng hiển thị lại địa chỉ (`EP-TC12`). Do đó không thể thao tác UI để gõ địa chỉ rỗng, toàn khoảng trắng, sai kiểu, biên độ dài `1..256` ký tự, chuỗi đa dòng/Unicode, XSS/SQLi, kiểm nhãn `*` (`EP-TC25`) hay kiểm tra điền sẵn từ hồ sơ (`EP-TC32`). | Đã kiểm thử tự động ở tầng API `POST /api/checkout` trong HW02 (`run_fr08.js`). |
| `EP-TC04`, `EP-TC05` | 2 | **Thuần định dạng HTTP Header `Authorization`:** Trên Web UI, `AuthContext.jsx` tự gọi `GET /api/users/me` khi khởi tạo và tự động `logout()` xóa token giả mạo khỏi `localStorage`, còn `Checkout.jsx` luôn ghép cứng tiền tố `` `Bearer ${token}` `` nên người dùng không thể sinh header sai chữ ký hoặc thiếu tiền tố `Bearer ` từ giao diện. | Bộ kiểm thử API HW02 (`run_fr08.js`); trường hợp thiếu token trên UI đã được bao phủ bởi `FR08-EP-TC03` và `FR08-EP-TC21`. |
| `EP-TC13`, `EP-TC18` | 2 | **Thuần cấu trúc JSON Payload của `total_amount`:** `Checkout.jsx` luôn gửi khóa `total_amount` đã ép kiểu `Number(...)` từ `<input type="number">`, nên không thể bỏ hẳn khóa `total_amount` (`EP-TC13`) hay truyền kiểu chuỗi `"abc"` (`EP-TC18`) qua thao tác người dùng chuẩn. | Bộ kiểm thử API HW02 (`run_fr08.js`). |
| `SR-TC05` | 1 | **Lỗ hổng IDOR API thuần (`BUG-007` tại `GET /api/orders/:id`):** Ứng dụng Web người dùng (`frontend-web/src/App.jsx`) không có route hay màn hình nào gọi endpoint `GET /api/orders/:id`. | Bộ kiểm thử API HW02 (`run_fr08.js`). |

## 2. Các TC trùng lớp tương đương / triệu chứng đã có đại diện trong 15 TC (7 TC)

| Nhóm / Mã TC HW02 | Số lượng | TC đại diện trong `FR08.spec.ts` | Lý do chọn đại diện |
|---|---:|---|---|
| `EP-TC01`, `EP-TC02` | 2 | `FR08-EP-TC22`, `FR08-EP-TC23`, `FR08-BV-TC01`, `FR08-EP-TC20` | Luồng E2E đặt hàng hợp lệ, hiển thị danh sách sản phẩm và kiểm tra xóa giỏ sau thanh toán (`R2`) đã được bao phủ trên Web UI *(đồng thời tránh bị nhiễu bởi lỗi nút "Thêm vào giỏ hàng" phải bấm 2 lần ở trang Chi tiết sản phẩm `FR-06`)*. |
| `EP-TC15`, `EP-TC16` | 2 | `FR08-EP-TC14`, `FR08-EP-TC17`, `FR08-EP-TC24` | Cùng cơ chế sửa ô `<input type="number">` gian lận giá (`BUG-004`) với đại diện dương nhỏ `1`₫ và số âm `-1`₫. |
| `EP-TC28`, `EP-TC29` | 2 | `FR08-EP-TC21`, `FR08-EP-TC22`, `FR08-EP-TC30`, `FR08-EP-TC31` | Các mục quy chuẩn bố cục tĩnh phụ thuộc cùng nhóm `BUG-008` (Breadcrumb, thẻ `<h1>`) đã có 4 ca UI đa dạng đại diện. |
| `SR-TC02` | 1 | `FR08-EP-TC20` | `SR-TC02` kiểm tra bắn song song 2 HTTP request cùng mili-giây ở tầng mạng (trên UI nút submit có `disabled={loading}` trong khi chờ phản hồi); hệ quả tạo đơn trùng thứ 2 do không xóa giỏ (`BUG-005`) đã được kiểm trực tiếp qua `FR08-EP-TC20`. |
