# Danh sách Test Cases không tự động hóa trên Web UI — `FR-08`

Theo yêu cầu mục §6 đề bài HW04, bảng dưới đây ghi nhận các Test Cases của `FR-08` từ HW02 (26 / 43 TC) không đưa vào kịch bản tự động hóa giao diện Web (`tests/FR08.spec.ts`) và lý do kỹ thuật cụ thể.

> **Cập nhật đợt 2:** `EP-TC15` (sửa tổng tiền thành `999,999,999`₫) và `EP-TC16` (sửa thành `0`₫) trước đây xếp "trùng lớp" đã được đưa vào `data/FR08.json` (tổng 17 TC), dùng lại flow `tamper_total_amount_ui`. Các dòng mới có `ui_oracle_status = "AI suy ra – chờ SV duyệt"` cho tới khi sinh viên duyệt.

## 1. Các TC không thể tự động hóa qua thao tác Web UI (21 TC)

| Mã TC HW02 | Số lượng | Lý do không thể tự động hóa qua Web UI | Cách kiểm chứng thay thế |
|---|---:|---|---|
| `EP-TC07`, `EP-TC08`, `EP-TC09`, `EP-TC10`, `EP-TC11`, `EP-TC12`, `EP-TC25`, `EP-TC26`, `EP-TC32`, `BV-TC02`, `BV-TC03`, `BV-TC04`, `BV-TC05`, `BV-TC06`, `SR-TC03`, `SR-TC04` | 16 | **Blocked trên giao diện Web do `Checkout.jsx` thiếu hoàn toàn trường nhập `shipping_address`:** Trang `/checkout` không render bất kỳ ô `<input>` / `<textarea>` địa chỉ giao hàng nào (lỗi cấu trúc này đã được phát hiện trực tiếp tại `FR08-EP-TC22`), đồng thời ứng dụng Web người dùng (`App.jsx`) cũng không có trang chi tiết đơn hàng hiển thị lại địa chỉ (`EP-TC12`). Do đó không thể thao tác UI để gõ địa chỉ rỗng, toàn khoảng trắng, sai kiểu, biên độ dài `1..256` ký tự, chuỗi đa dòng/Unicode, XSS/SQLi, kiểm nhãn `*` (`EP-TC25`) hay kiểm tra điền sẵn từ hồ sơ (`EP-TC32`). | Đã kiểm thử tự động ở tầng API `POST /api/checkout` trong HW02 (`run_fr08.js`). |
| `EP-TC04`, `EP-TC05` | 2 | **Thuần định dạng HTTP Header `Authorization`:** Trên Web UI, `AuthContext.jsx` tự gọi `GET /api/users/me` khi khởi tạo và tự động `logout()` xóa token giả mạo khỏi `localStorage`, còn `Checkout.jsx` luôn ghép cứng tiền tố `` `Bearer ${token}` `` nên người dùng không thể sinh header sai chữ ký hoặc thiếu tiền tố `Bearer ` từ giao diện. | Bộ kiểm thử API HW02 (`run_fr08.js`); trường hợp thiếu token trên UI đã được bao phủ bởi `FR08-EP-TC03` và `FR08-EP-TC21`. |
| `EP-TC13`, `EP-TC18` | 2 | **Thuần cấu trúc JSON Payload của `total_amount`:** `Checkout.jsx` luôn gửi khóa `total_amount` đã ép kiểu `Number(...)` từ `<input type="number">`, nên không thể bỏ hẳn khóa `total_amount` (`EP-TC13`) hay truyền kiểu chuỗi `"abc"` (`EP-TC18`) qua thao tác người dùng chuẩn. | Bộ kiểm thử API HW02 (`run_fr08.js`). |
| `SR-TC05` | 1 | **Lỗ hổng IDOR API thuần (`BUG-007` tại `GET /api/orders/:id`):** Ứng dụng Web người dùng (`frontend-web/src/App.jsx`) không có route hay màn hình nào gọi endpoint `GET /api/orders/:id`. | Bộ kiểm thử API HW02 (`run_fr08.js`). |

## 2. Các TC chưa tự động hóa vì lý do khác (5 TC)

| Mã TC HW02 | Số lượng | Lý do | Cách kiểm chứng thay thế |
|---|---:|---|---|
| `EP-TC01` | 1 | Oracle HW02 gồm địa chỉ hợp lệ `ADDR_NOM`, nhưng `/checkout` không có ô địa chỉ (`BUG-11`); phần còn lại của luồng (2 sản phẩm, tạo đơn, xóa giỏ) trùng đầu vào với `FR08-EP-TC22`. | `FR08-EP-TC22`. |
| `EP-TC02` | 1 | Cần giỏ có 1 sản phẩm số lượng 3; flow hiện tại thêm sản phẩm từ trang chủ (mỗi lần bấm +1) nên cần nhánh mới điều chỉnh số lượng trong `/cart` trước khi thanh toán. | Bộ kiểm thử API HW02 (`run_fr08.js`). |
| `EP-TC28`, `EP-TC29` | 2 | Kiểm tra bố cục tĩnh (Breadcrumb, số thẻ `<h1>`) cần thêm 2 nhánh flow mới; cùng nhóm lỗi quy chuẩn UI `BUG-11` đã có `FR08-EP-TC21`, `EP-TC22`, `EP-TC30`, `EP-TC31` ghi nhận. | Kiểm tra thủ công ở HW02. |
| `SR-TC02` | 1 | Kiểm tra bắn song song 2 HTTP request cùng mili-giây ở tầng mạng; trên UI nút submit có `disabled={loading}` khi chờ phản hồi nên người dùng không tạo được 2 request đồng thời. Hệ quả tạo đơn trùng do không xóa giỏ đã kiểm qua `FR08-EP-TC20`. | Bộ kiểm thử API HW02 (`run_fr08.js`). |
