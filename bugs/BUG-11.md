# BUG-11 — [HW04][FR-08] Giao diện `/checkout` không chặn khách chưa đăng nhập, thiếu hoàn toàn trường Địa chỉ giao hàng, sai định dạng tiền tệ và sai màu nút đặt hàng

## Thông tin chung
- **Feature:** `FR-08` — Thanh toán (Checkout – Web User)
- **Test Case liên quan (bug chính):** `FR08-EP-TC21`, `FR08-EP-TC22`, `FR08-EP-TC30`, `FR08-EP-TC31`
- **Mức độ nghiêm trọng (Severity):** `Major (High)` (UI/UX & Access Control trên Route)
- **Mức độ ưu tiên (Priority):** `High`
- **Thành phần:** Giao diện Web `http://localhost:5173/checkout` (`frontend-web/src/pages/Checkout.jsx`, `frontend-web/src/App.jsx`) và API `POST /api/checkout` (`backend/server.js`)
- **Môi trường tái hiện (HW04):** Windows 11, Playwright 1.66.0 — tái hiện 3/3 trình duyệt:
  - Chromium (`reports/FR08_chromium_20261213T220831/`)
  - Firefox (`reports/FR08_firefox_20261213T220905/`)
  - WebKit (`reports/FR08_webkit_20261213T221024/`)
- **Yêu cầu liên quan:** `README.md` FR-08 (dòng 104: chỉ người dùng đã đăng nhập mới tiến hành thanh toán được), FR-18/FR-22 & `api_specification.md` mục 4.3 (`shipping_address` bắt buộc), FR-21 (dòng 245: nút hành động tích cực màu xanh dương; dòng 246: đơn vị tiền luôn dùng ký hiệu `₫` và phân cách hàng nghìn).
- **Đối chiếu HW02:** Hồi quy từ `BUG-008` (nội dung kế thừa từ báo cáo HW02 của sinh viên `23120199`)

## Các bước tái hiện
1. Mở trình duyệt ở trạng thái chưa đăng nhập (không có `token` trong `localStorage`) và truy cập thẳng `http://localhost:5173/checkout` (`FR08-EP-TC21`).
2. Đăng nhập người dùng hợp lệ, thêm sản phẩm `#1 iPhone 15 Pro Max` (`30,000,000`₫) vào giỏ rồi chuyển sang `/checkout`.
3. Kiểm tra sự hiện diện của ô nhập **Địa chỉ giao hàng** (`FR08-EP-TC22`), định dạng hiển thị tiền tệ ở mục tổng tiền (`FR08-EP-TC30`) và màu nền `backgroundColor` của nút **"Xác Nhận Thanh Toán"** (`FR08-EP-TC31`).

## Kết quả mong đợi (theo đặc tả)
- Khách chưa đăng nhập mở thẳng `/checkout` phải bị chặn hoặc chuyển hướng về `/login`, không hiển thị form và nút đặt hàng.
- Form `/checkout` phải có trường nhập **Địa chỉ giao hàng** bắt buộc để gửi `shipping_address` lên Backend.
- Tất cả các vị trí hiển thị tiền tệ trên trang đều dùng thống nhất ký hiệu `₫` kèm dấu phân cách hàng nghìn (`.` hoặc `,`).
- Nút xác nhận đặt hàng dùng màu nền xanh dương (`B > R` và `B > G`) theo `FR-21`.

## Kết quả thực tế
- Khách chưa đăng nhập mở thẳng `/checkout` không bị chuyển hướng về `/login`, vẫn thấy toàn bộ form **"Xác Nhận Đơn Hàng"** và nút **"Xác Nhận Thanh Toán"** (`confirm_button_visible=true`).
- Form `/checkout` **thiếu hoàn toàn trường nhập Địa chỉ giao hàng** (`address_inputs=0`), khiến payload gửi lên `POST /api/checkout` không có `shipping_address` và Backend vẫn lưu `shipping_address = null`.
- Mục tổng tiền trên form dùng nhãn `"Tổng tiền thanh toán (VND):"` và hiển thị số nguyên thô `"30000000"` không có dấu phân cách hàng nghìn lẫn ký hiệu `₫`.
- Nút **"Xác Nhận Thanh Toán"** dùng màu nền xanh lá cây `rgb(22, 163, 74)` (`bg-green-600`) thay vì xanh dương.

**Assertion Fail:**
- `FR08-EP-TC21`: `Error: Khách chưa đăng nhập mở thẳng /checkout phải được chuyển hướng về /login (FR-08 dòng 104)`
- `FR08-EP-TC22`: `Error: Form /checkout phải có trường nhập Địa chỉ giao hàng (shipping_address)`
- `FR08-EP-TC30`: `Error: Mục Tổng tiền thanh toán trên form phải hiển thị định dạng phân cách hàng nghìn kèm ký hiệu ₫ (không hiển thị số thô / nhãn VND)`
- `FR08-EP-TC31`: `Error: Nút xác nhận đặt hàng phải có màu nền xanh dương (B > R và B > G theo FR-21 dòng 245)`

## Nguyên nhân gốc
- `frontend-web/src/App.jsx` (dòng 58) & `Checkout.jsx`: Route `<Route path="/checkout" element={<Checkout />} />` không bọc `ProtectedRoute` kiểm tra `user`/`token`.
- `frontend-web/src/pages/Checkout.jsx` (dòng 78–149): Không khai báo state hay thẻ `<input>` cho `shipping_address`; dùng nhãn `(VND)` kèm `<input type="number">` hiển thị số thô; gắn class `bg-green-600` cho nút submit.
- `backend/server.js` (dòng 301–313): Không kiểm tra tính bắt buộc của `shipping_address` trước khi tạo đơn.

## Bằng chứng ảnh chụp (Playwright)
![BUG-11 — Khách chưa đăng nhập vẫn mở thẳng được trang /checkout và thấy nút đặt hàng (FR08-EP-TC21)](https://github.com/HuynhDucThinh/Software-Testing-HW04/blob/main/bugs/evidence/FR08/FR08_BUG008_EP-TC21_unauth_checkout.png?raw=true)

![BUG-11 — Form /checkout thiếu ô địa chỉ, dùng số thô VND và nút đặt hàng màu xanh lá (FR08-EP-TC31)](https://github.com/HuynhDucThinh/Software-Testing-HW04/blob/main/bugs/evidence/FR08/FR08_BUG008_EP-TC31_green_submit_and_currency.png?raw=true)

*(Tệp ảnh local: `bugs/evidence/FR08/FR08_BUG008_EP-TC21_unauth_checkout.png`, `bugs/evidence/FR08/FR08_BUG008_EP-TC31_green_submit_and_currency.png`)*
