# BUG-09 — [HW04][FR-08] Giỏ hàng không được xóa sau khi thanh toán thành công, cho phép đặt lặp đơn hàng trùng thứ 2

## Thông tin chung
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

## Các bước tái hiện
1. Đăng nhập trên `http://localhost:5173`, thêm 1 hoặc 2 sản phẩm vào giỏ hàng, vào **Giỏ hàng** → bấm **"Tiến hành thanh toán"** → tại `/checkout` bấm **"Xác Nhận Thanh Toán"** lần 1 (nhận màn hình *"Thanh toán thành công!"*, tạo đơn hàng thứ 1).
2. Bấm **"Quay lại trang chủ"**, sau đó bấm vào liên kết **"Giỏ hàng"** trên thanh Header (`FR08-BV-TC01`, `FR08-EP-TC22`).
3. Tại trang `/cart` (khi thấy sản phẩm cũ vẫn còn), bấm tiếp **"Tiến hành thanh toán"** → **"Xác Nhận Thanh Toán"** lần 2 (`FR08-EP-TC20`) và kiểm tra `GET /api/orders/my-orders`.

## Kết quả mong đợi (theo đặc tả)
- Ngay sau khi thanh toán thành công, toàn bộ giỏ hàng của người dùng phải được làm sạch (trang `/cart` hiển thị *"Giỏ hàng của bạn đang trống"* với `0` dòng sản phẩm).
- Người dùng không thể tiếp tục bấm đặt lại lần 2 từ giỏ hàng cũ; tổng số đơn hàng trong `GET /api/orders/my-orders` giữ nguyên `1`.

## Kết quả thực tế
- Trên cả 3 trình duyệt, sau khi thanh toán thành công và quay lại `/cart`, toàn bộ sản phẩm vừa đặt vẫn nằm nguyên trong bảng giỏ hàng (`cart_after=1_rows` ở `BV-TC01`, `cart_after=2_rows` ở `EP-TC22`).
- Khi bấm tiếp sang `/checkout` và xác nhận lần 2 (`FR08-EP-TC20`), hệ thống trả tiếp `HTTP 200 OK` và tạo ra **đơn hàng trùng thứ 2** trong CSDL (`orders=1->2`).

**Assertion Fail:**
- `FR08-EP-TC20`: `Error: Giỏ hàng sau lần thanh toán thứ 1 phải rỗng để không cho phép đi tiếp sang thanh toán lần 2 (R2)`
- `FR08-BV-TC01`: `Error: Sau khi thanh toán giỏ hàng biên LB=1 sản phẩm, trang /cart phải hiển thị trạng thái giỏ trống (FR-08 dòng 108)`

**Quan sát thực tế:**
- `FR08-EP-TC20`: `API=1st=200,2nd=200 | orders=1->2 | latest_total=30000000 | cart_after=1_rows_after_1st`
- `FR08-BV-TC01`: `API=200 | orders=0->1 | latest_total=30000000 | cart_after=1_rows`

## Nguyên nhân gốc
- `frontend-web/src/pages/Checkout.jsx` (dòng 8, 40–66): Component đã destructure hàm `clearCart` từ `useCart()` ở dòng 8 (`const { cart, cartTotal, clearCart } = useCart();`) nhưng trong `handleCheckout()` sau khi `axios.post('/api/checkout', ...)` thành công lại **bỏ quên không gọi `clearCart()`**, chỉ gọi `setSuccess(true)`.
- `backend/server.js` (dòng 301–313): Handler `POST /api/checkout` phía Backend cũng không có lệnh xóa `userCarts[userId] = []` sau khi chèn đơn hàng vào bảng `orders`.

## Bằng chứng ảnh chụp (Playwright)
![BUG-09 — Trang /cart vẫn còn nguyên sản phẩm sau khi lần thanh toán thứ 1 đã thành công](https://github.com/HuynhDucThinh/Software-Testing-HW04/blob/main/bugs/evidence/FR08/FR08_BUG005_BV-TC01_cart_not_cleared.png?raw=true)

*(Tệp ảnh local: `bugs/evidence/FR08/FR08_BUG005_BV-TC01_cart_not_cleared.png`, `bugs/evidence/FR08/FR08_BUG005_EP-TC20_duplicate_checkout.png`)*
