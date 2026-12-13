# Gom nhóm dữ kiện Test Case Fail — FR08

> Chỉ liệt kê dữ kiện thất bại thực tế từ `results.json` để sinh viên tự phân tích nguyên nhân gốc và viết Bug Report.

## Nhóm G1 (1 TC)

- **Chữ ký assertion đầu tiên:** `Error: Form /checkout phải có trường nhập Địa chỉ giao hàng (shipping_address)`
- **Các TC bị Fail:** `FR08-EP-TC22`
- **Đối chiếu mã Bug HW02 (nếu có):** `BUG-008`

## Nhóm G2 (1 TC)

- **Chữ ký assertion đầu tiên:** `Error: Tổng tiền thanh toán trên /checkout không được phép có ô <input> cho người dùng chỉnh sửa trực tiếp (FR-08 dòng 105)`
- **Các TC bị Fail:** `FR08-EP-TC24`
- **Đối chiếu mã Bug HW02 (nếu có):** `BUG-004`

## Nhóm G3 (1 TC)

- **Chữ ký assertion đầu tiên:** `Error: Mục Tổng tiền thanh toán trên form phải hiển thị định dạng phân cách hàng nghìn kèm ký hiệu ₫ (không hiển thị số thô / nhãn VND)`
- **Các TC bị Fail:** `FR08-EP-TC30`
- **Đối chiếu mã Bug HW02 (nếu có):** `BUG-008`

## Nhóm G4 (1 TC)

- **Chữ ký assertion đầu tiên:** `Error: Nút xác nhận đặt hàng phải có màu nền xanh dương (B > R và B > G theo FR-21 dòng 245)`
- **Các TC bị Fail:** `FR08-EP-TC31`
- **Đối chiếu mã Bug HW02 (nếu có):** `BUG-008`

## Nhóm G5 (1 TC)

- **Chữ ký assertion đầu tiên:** `Error: Khách chưa đăng nhập mở thẳng /checkout phải được chuyển hướng về /login (FR-08 dòng 104)`
- **Các TC bị Fail:** `FR08-EP-TC21`
- **Đối chiếu mã Bug HW02 (nếu có):** `BUG-008`

## Nhóm G6 (1 TC)

- **Chữ ký assertion đầu tiên:** `Error: POST /api/checkout với giỏ hàng rỗng (0 sản phẩm) phải bị từ chối HTTP 4xx (khuyến nghị 400 theo Q3)`
- **Các TC bị Fail:** `FR08-EP-TC06`
- **Đối chiếu mã Bug HW02 (nếu có):** `BUG-006`

## Nhóm G7 (4 TC)

- **Chữ ký assertion đầu tiên:** `Error: Backend bắt buộc phải tự tính lại đúng tổng tiền thực của giỏ hàng, tuyệt đối không lưu số tiền gian lận từ client (FR-08 dòng 107, Q2)`
- **Các TC bị Fail:** `FR08-EP-TC14`, `FR08-EP-TC15`, `FR08-EP-TC16`, `FR08-EP-TC17`
- **Đối chiếu mã Bug HW02 (nếu có):** `BUG-004`

## Nhóm G8 (1 TC)

- **Chữ ký assertion đầu tiên:** `Error: Giỏ hàng sau lần thanh toán thứ 1 phải rỗng để không cho phép đi tiếp sang thanh toán lần 2 (R2)`
- **Các TC bị Fail:** `FR08-EP-TC20`
- **Đối chiếu mã Bug HW02 (nếu có):** `BUG-005`

## Nhóm G9 (1 TC)

- **Chữ ký assertion đầu tiên:** `Error: Sau khi thanh toán giỏ hàng biên LB=1 sản phẩm, trang /cart phải hiển thị trạng thái giỏ trống (FR-08 dòng 108)`
- **Các TC bị Fail:** `FR08-BV-TC01`
- **Đối chiếu mã Bug HW02 (nếu có):** `BUG-005`

## Nhóm G10 (1 TC)

- **Chữ ký assertion đầu tiên:** `Error: Backend phải tự tính tổng tiền đơn hàng theo giá sản phẩm mới nhất trong CSDL thay vì dùng giá cũ từ client (FR-08 dòng 107, R1)`
- **Các TC bị Fail:** `FR08-SR-TC01`
- **Đối chiếu mã Bug HW02 (nếu có):** `BUG-004`

