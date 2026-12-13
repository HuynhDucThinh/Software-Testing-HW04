# BUG-10 — [HW04][FR-08] Hệ thống cho phép thanh toán và tạo đơn hàng rỗng (0₫) khi giỏ hàng không có sản phẩm nào

## Thông tin chung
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

## Các bước tái hiện
1. Đăng nhập tài khoản người dùng mới chưa thêm bất kỳ sản phẩm nào vào giỏ (`0` sản phẩm).
2. Mở trang `http://localhost:5173/checkout` trên trình duyệt.
3. Quan sát danh sách sản phẩm trống (`0` dòng), tổng thanh toán `0 ₫` nhưng nút **"Xác Nhận Thanh Toán"** vẫn bật sáng; bấm **"Xác Nhận Thanh Toán"** và kiểm tra `GET /api/orders/my-orders`.

## Kết quả mong đợi (theo đặc tả)
- Khi giỏ hàng rỗng (`0` sản phẩm), giao diện `/checkout` phải chuyển hướng về giỏ hàng hoặc vô hiệu hóa nút đặt hàng, đồng thời Backend phải từ chối request bằng mã `HTTP 400 Bad Request` và không tạo bản ghi đơn hàng rỗng trong CSDL.

## Kết quả thực tế
- Trên cả 3 trình duyệt, trang `/checkout` vẫn cho bấm **"Xác Nhận Thanh Toán"** khi danh sách sản phẩm rỗng, gửi `items: [], total_amount: 0` lên Backend.
- Backend trả về `HTTP 200 OK`, giao diện hiện *"Thanh toán thành công!"* và CSDL sinh ra một đơn hàng rác có `total_amount = 0`, `status = 'pending'`.

**Assertion Fail:**
`Error: POST /api/checkout với giỏ hàng rỗng (0 sản phẩm) phải bị từ chối HTTP 4xx (khuyến nghị 400 theo Q3)`

**Quan sát thực tế:**
`API=200 | orders=0->1 | latest_total=0 | cart_after=0_items | dialog="(none)" | url=http://localhost:5173/checkout`

## Nguyên nhân gốc
- `frontend-web/src/pages/Checkout.jsx` (dòng 40–66, 142–148): Không kiểm tra `cart.length === 0` khi render hoặc trong `handleCheckout()`, và nút submit chỉ có `disabled={loading}` thay vì `disabled={loading || cart.length === 0}`.
- `backend/server.js` (dòng 301–313): Handler `POST /api/checkout` không kiểm tra số lượng sản phẩm trong giỏ hàng (`items` / `userCarts[userId]`) trước khi chạy `INSERT INTO orders`.

## Bằng chứng ảnh chụp (Playwright)
![BUG-10 — Form /checkout rỗng 0 sản phẩm nhưng vẫn bật nút Xác Nhận Thanh Toán và tạo đơn 0 đồng](https://github.com/HuynhDucThinh/Software-Testing-HW04/blob/main/bugs/evidence/FR08/FR08_BUG006_EP-TC06_empty_cart_checkout.png?raw=true)

*(Tệp ảnh local: `bugs/evidence/FR08/FR08_BUG006_EP-TC06_empty_cart_checkout.png`)*
