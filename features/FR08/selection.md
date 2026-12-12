# Lựa chọn Test Cases Tự động hóa Web UI — `FR-08` (Thanh toán – Checkout)

- **Nguồn đối chiếu:** `appendix/hw02_baseline_tcs.json` (trích từ 43 TC `FR-08` của HW02 — MSSV `23120199`).
- **Tệp dữ liệu Data-Driven:** `data/FR08.json` (**15 Test Cases**, vượt mức tối thiểu ≥ 12 TC của đề bài).
- **Cổng giao diện mục tiêu:** Web người dùng `http://localhost:5173` (`Home.jsx` → `Cart.jsx` → `Checkout.jsx`).
- **Cơ chế cô lập dữ liệu & điều hướng SPA:**
  - Mỗi TC tạo tài khoản độc lập qua `freshUser()` (`POST /api/register`), hoàn toàn không làm biến đổi đơn hàng của `test@eshop.com` hay ảnh hưởng giữa các TC.
  - Vì `CartContext.jsx` giữ giỏ hàng trong React in-memory state (`useState([])`), sau khi thêm sản phẩm ở Trang chủ (`/`), kịch bản bắt buộc điều hướng bằng thao tác click SPA (link `"Giỏ hàng"` trên Header → nút `"Tiến hành thanh toán"`), **tuyệt đối không gọi `page.goto()` giữa chừng** làm mất state giỏ hàng (trừ các ca chủ đích kiểm tra truy cập trực tiếp `/checkout` khi giỏ rỗng hoặc chưa đăng nhập).
  - Riêng ca `FR08-SR-TC01` (Admin đổi giá sản phẩm `#1` trước lúc checkout) dùng khối `try ... finally` khôi phục lại đúng giá gốc `30,000,000`₫ của sản phẩm `#1` ngay khi ca kết thúc.
- **Trạng thái duyệt:** `AI đề xuất – chờ SV duyệt`.

---

## 1. Thống kê phân bố 15 Test Cases đã chọn

| Phân loại | Số lượng | Danh sách mã TC |
|---|---:|---|
| **Positive** | 7 | `FR08-EP-TC22`, `FR08-EP-TC23`, `FR08-EP-TC19`, `FR08-EP-TC27`, `FR08-EP-TC24`, `FR08-EP-TC30`, `FR08-EP-TC31` |
| **Negative** | 6 | `FR08-EP-TC03`, `FR08-EP-TC21`, `FR08-EP-TC06`, `FR08-EP-TC14`, `FR08-EP-TC17`, `FR08-EP-TC20` |
| **Boundary (BVA)** | 1 | `FR08-BV-TC01` (`LB = 1` dòng sản phẩm trong giỏ, cặp đôi với biên ngoài `0` sản phẩm của `FR08-EP-TC06`) |
| **Edge (EG)** | 1 | `FR08-SR-TC01` (Admin đổi giá sản phẩm trong CSDL sau khi User đã thêm vào giỏ nhưng trước lúc bấm thanh toán) |
| **Tổng cộng** | **15** | **3 ca từng Pass ở HW02 + 12 ca từng Fail ở HW02** *(dự kiến trên UI SPA thực tế có **4 ca Pass đối chứng**: `EP-TC19`, `EP-TC27`, `EP-TC03` và `EP-TC23`)* |

> Quy ước phân loại (nhất quán với `FR-03` và `FR-14`): luồng đặt hàng hợp lệ / kiểm tra thuộc tính giao diện và phân lập dưới dữ liệu hợp lệ → **Positive**; truy cập thiếu xác thực, giỏ rỗng, can thiệp sửa giá hoặc đặt lặp trên giỏ đã thanh toán → **Negative**; điểm biên số lượng dòng giỏ hàng → **Boundary**; ca chuyển đổi trạng thái giá liên thời điểm giữa thêm giỏ và thanh toán → **Edge**.

---

## 2. Bảng chi tiết 15 Test Cases được chọn vào `data/FR08.json`

| # | Mã TC (`tc_id`) | Loại | Kỹ thuật | KQ HW02 | Bug HW02 | Mô tả & Oracle giao diện Web (`ui_oracle`) | Lý do chọn & Ghi chú giả định |
|---:|---|---|---|---|---|---|---|
| 1 | `FR08-EP-TC22` | Positive | EP | Fail | `BUG-008` | Đăng nhập → thêm `#1` (`30,000,000`₫) + `#2` (`28,000,000`₫) → qua Giỏ hàng sang `/checkout`: form có ô Địa chỉ giao hàng; bấm `"Xác Nhận Thanh Toán"` → báo thành công, tạo 1 đơn `pending` đúng `58,000,000`₫, quay về mở lại Giỏ hàng thì giỏ đã trống. | Kịch bản E2E cốt lõi kiểm tra trọn vẹn form địa chỉ, tạo đơn, tổng tiền và xóa giỏ sau thanh toán (`FR-08` dòng 104–108). |
| 2 | `FR08-EP-TC23` | Positive | EP | Fail | `BUG-008` | Thêm 2 sản phẩm (`#1` × 1 và `#2` × 1) ở Trang chủ rồi điều hướng SPA tới `/checkout` → danh sách sản phẩm hiển thị đủ 2 dòng (đúng tên, số lượng `x 1`, thành tiền từng món) và dòng `"Tổng thanh toán"` khớp `58,000,000`₫. | Kiểm tra hiển thị danh sách sản phẩm đặt mua (`FR-08` dòng 106) khi điều hướng SPA giữ nguyên `CartContext`. |
| 3 | `FR08-EP-TC19` | Positive | EP | Pass | — | Hai `BrowserContext` độc lập: User A thêm `#1` (`30,000,000`₫), User B thêm `#3` (`45,000,000`₫). User A hoàn tất thanh toán → A có 1 đơn mới `30,000,000`₫; trang `/cart` của B vẫn còn nguyên `#3` và `my-orders` của B vẫn bằng `0`. | Ca đối chứng Pass kiểm tra tính phân lập giỏ hàng & đơn hàng giữa hai người dùng (`R4`). |
| 4 | `FR08-EP-TC27` | Positive | EP | Pass | — | Tại `/checkout`, kích hoạt thông báo lỗi tại chỗ trên form (nhập mã giảm giá không tồn tại `"INVALID999"` → bấm `"Áp dụng"`) → phần tử lỗi nằm phía trên nút `"Xác Nhận Thanh Toán"` (`bottom(lỗi) <= top(nút)`). | Ca đối chứng Pass kiểm tra vị trí hình học vùng thông báo lỗi theo `FR-22` (README dòng 255, kế thừa cách đo của HW02). |
| 5 | `FR08-EP-TC24` | Positive | EP | Fail | `BUG-004` | Mở `/checkout` với giỏ `58,000,000`₫ → tổng tiền tự động tính đúng và chỉ hiển thị tĩnh hoặc `readOnly`/`disabled`, không có ô `<input>` cho người dùng tự gõ sửa. | Kiểm tra trực tiếp ràng buộc giao diện không cho sửa tổng tiền (`FR-08` dòng 105, lỗ hổng `BUG-004`). |
| 6 | `FR08-EP-TC30` | Positive | EP | Fail | `BUG-008` | Mở `/checkout` với `#1` (`30,000,000`₫) → mọi vùng hiển thị tiền tệ (dòng sản phẩm, mục Tổng tiền thanh toán và dòng Tổng thanh toán cuối form) đều dùng ký hiệu `₫` kèm dấu phân cách hàng nghìn (`.` hoặc `,`). | Kiểm tra quy chuẩn đơn vị tiền tệ `₫` và phân cách hàng nghìn trên toàn form (`FR-21` dòng 246). |
| 7 | `FR08-EP-TC31` | Positive | EP | Fail | `BUG-008` | Tại `/checkout`, nút `"Xác Nhận Thanh Toán"` có màu nền thuộc nhóm xanh dương (`B > R` và `B > G`). | Kiểm tra quy chuẩn màu sắc nút hành động đặt hàng chính (`FR-21` dòng 245). |
| 8 | `FR08-EP-TC03` | Negative | EP | Pass | — | Đăng nhập → thêm `#1` → vào `/checkout` → bấm nút `"Thoát"` trên Header để xóa phiên đăng nhập ngay tại trang → bấm `"Xác Nhận Thanh Toán"`: request thiếu `Authorization` bị từ chối `HTTP 401`, bật thông báo lỗi và `my-orders` vẫn `0` đơn (`OC-NO`). | Ca đối chứng Pass xác minh Backend chặn `401` khi thao tác đặt hàng từ UI sau khi đã đăng xuất (`FR-08` dòng 104, `SEC-02`). |
| 9 | `FR08-EP-TC21` | Negative | EP | Fail | `BUG-008` | Phiên trình duyệt chưa đăng nhập điều hướng trực tiếp tới `/checkout` → bị chặn hoặc chuyển hướng về `/login`, không hiển thị nút `"Xác Nhận Thanh Toán"`. | Kiểm tra bảo vệ route (Auth Guard) trên giao diện Web khi khách vãng lai mở thẳng `/checkout`. |
| 10 | `FR08-EP-TC06` | Negative | EP | Fail | `BUG-006` | Đã đăng nhập nhưng giỏ hàng rỗng (`0` sản phẩm), mở `/checkout` bấm `"Xác Nhận Thanh Toán"` → bị chặn hoặc trả lỗi 4xx (`400` theo **Giả định Q3**), không tạo đơn rỗng trong `my-orders`. | Kiểm tra biên ngoài miền `0` sản phẩm ngay trên UI (phát hiện trực tiếp `BUG-006`). |
| 11 | `FR08-EP-TC14` | Negative | EP | Fail | `BUG-004` | Giỏ `#1` (`30,000,000`₫), trên `/checkout` gõ sửa ô tổng tiền thành `1`₫ rồi bấm đặt hàng → Backend phải từ chối 4xx (`0` đơn) hoặc tự tính lại lưu đúng `30,000,000`₫; tuyệt đối không lưu đơn giá `1`₫ (**Giả định Q2**). | Tái hiện E2E lỗ hổng Critical `BUG-004` (Price Tampering) từ ô `<input type="number">` trên UI xuống CSDL. |
| 12 | `FR08-EP-TC17` | Negative | EP | Fail | `BUG-004` | Giỏ `#1` (`30,000,000`₫), trên `/checkout` gõ sửa ô tổng tiền thành `-1`₫ rồi bấm đặt hàng → chặn/từ chối 4xx hoặc lưu đúng `30,000,000`₫; không lưu tổng tiền âm `-1`₫ (`OC-TOTAL`). | Kiểm tra miền giá trị âm trên ô tổng tiền thanh toán của `/checkout` (`BUG-004`). |
| 13 | `FR08-EP-TC20` | Negative | EP | Fail | `BUG-005` | Sau khi đặt hàng lần 1 thành công (`1` đơn), bấm `"Quay lại trang chủ"` và vào lại Giỏ hàng / `/checkout` thử đặt lần 2 → do giỏ lần 1 phải được xóa sạch (`R2`) nên không thể đặt lặp; số đơn trong `my-orders` giữ nguyên `1`. | Kiểm tra hệ quả thực tế trên UI khi `Checkout.jsx` không gọi `clearCart()` làm phát sinh đơn hàng trùng thứ 2 (`BUG-005`). |
| 14 | `FR08-BV-TC01` | Boundary | BVA | Fail | `BUG-005` | Biên dưới hợp lệ `LB = 1` dòng sản phẩm (`#1` × 1 = `30,000,000`₫) → đặt hàng thành công `2xx`, tạo 1 đơn `pending` đúng `30,000,000`₫, và mở lại `/cart` thấy `"Giỏ hàng của bạn đang trống"`. | Cặp biên dưới hợp lệ `LB = 1` đi đôi với `FR08-EP-TC06` (`0` sản phẩm), kiểm tra trọn vẹn tạo đơn & xóa giỏ. |
| 15 | `FR08-SR-TC01` | Edge | EG | Fail | `BUG-004` | User thêm `#1` (`30,000,000`₫) vào giỏ; trước lúc bấm `"Xác Nhận Thanh Toán"`, Admin đổi giá `#1` trong CSDL thành `30,050,000`₫ → đơn mới phải lưu `total_amount = 30050000` theo giá CSDL mới nhất (`FR-08` dòng 107, `R1`). | Edge case liên thời điểm chứng minh Backend tin mù quáng giá cũ từ React state thay vì tự tính từ CSDL; khôi phục giá gốc trong `finally`. |

---

## 3. Các giả định giao diện (`assumptions`) cần Sinh viên duyệt

Trong `data/FR08.json`, các đường dẫn, nhãn điều hướng và tiền tố thông báo giao diện được tách riêng vào khối `assumptions`:
- `web_base_url`: `"http://localhost:5173"`, các route: `"/"`, `"/login"`, `"/cart"`, `"/checkout"`
- Điều hướng Header & Trang chủ: `navbar_cart_link_text = "Giỏ hàng"`, `navbar_logout_button_text = "Thoát"`, `home_add_to_cart_button_text = "Thêm vào giỏ"`
- Trang Giỏ hàng (`/cart`): `cart_heading_text = "Giỏ Hàng"`, `cart_empty_heading_text = "Giỏ hàng của bạn đang trống"`, `cart_proceed_checkout_button_text = "Tiến hành thanh toán"`
- Trang Thanh toán (`/checkout`): `checkout_heading_text = "Xác Nhận Đơn Hàng"`, `checkout_total_label_text = "Tổng tiền thanh toán (VND):"`, `checkout_summary_total_prefix = "Tổng thanh toán:"`, `checkout_coupon_placeholder = "Nhập mã giảm giá..."`, `checkout_apply_coupon_button_text = "Áp dụng"`, `checkout_confirm_button_text = "Xác Nhận Thanh Toán"`, `checkout_success_heading_text = "Thanh toán thành công!"`, `checkout_back_home_button_text = "Quay lại trang chủ"`, `checkout_error_alert_prefix = "Lỗi khi thanh toán:"`
- Từ khóa nhận diện trường Địa chỉ giao hàng (nếu có): `address_field_keywords = ["Địa chỉ", "địa chỉ", "shipping", "address"]`
- Dữ liệu sản phẩm seed đối chiếu: `#1 iPhone 15 Pro Max` (`30,000,000`), `#2 Samsung Galaxy S24 Ultra` (`28,000,000`), `#3 MacBook Pro M3` (`45,000,000`).

---

## 4. Lý do loại trừ / không tự động hóa Web UI cho 28 TC còn lại của HW02

| Nhóm / Mã TC HW02 | Số lượng | Lý do không đưa vào kịch bản Web UI (`FR08.spec.ts`) |
|---|---:|---|
| `EP-TC04`, `EP-TC05` | 2 | **Thuần định dạng HTTP Header `Authorization`:** Kiểm tra chữ ký JWT giả mạo (`Bearer token.gia.mao`) hoặc thiếu tiền tố `Bearer `. Trên giao diện Web, `AuthContext.jsx` tự gọi `GET /api/users/me` khi khởi tạo và tự động `logout()` xóa token lỗi khỏi `localStorage`, còn `Checkout.jsx` luôn ghép cứng `` `Bearer ${token}` `` nên không thể sinh header sai tiền tố từ UI (trường hợp không có token đã được bao phủ bởi `FR08-EP-TC03` và `FR08-EP-TC21`). |
| `EP-TC13`, `EP-TC18` | 2 | **Thuần cấu trúc JSON Payload của `total_amount`:** Kiểm tra xóa hẳn khóa `total_amount` khỏi body JSON (`EP-TC13`) hoặc truyền chuỗi phi số `"abc"` (`EP-TC18`). Trên Web UI, `Checkout.jsx` luôn gửi khóa `total_amount` ép kiểu `Number(...)` từ `<input type="number">`, không thể gửi thiếu khóa hoặc chuỗi `"abc"` qua thao tác người dùng chuẩn. |
| `EP-TC07`, `EP-TC08`, `EP-TC09`, `EP-TC10`, `EP-TC11`, `EP-TC12`, `EP-TC25`, `EP-TC26`, `EP-TC32`, `BV-TC02`, `BV-TC03`, `BV-TC04`, `BV-TC05`, `BV-TC06`, `SR-TC03`, `SR-TC04` | 16 | **Blocked trên Web UI do `Checkout.jsx` thiếu hoàn toàn trường nhập `shipping_address`:** Trang `/checkout` thực tế không render bất kỳ ô nhập Địa chỉ giao hàng nào (đã được phát hiện trực tiếp bởi `FR08-EP-TC22`), đồng thời Web người dùng (`App.jsx`) cũng không có trang lịch sử/chi tiết đơn hàng hiển thị lại `shipping_address` (`EP-TC12`). Vì không có ô input trên DOM nên không thể thao tác UI để gõ địa chỉ rỗng, khoảng trắng, kiểu số, biên độ dài `1..256` ký tự, chuỗi đa dòng/Emoji, XSS hay SQL Injection, cũng không có nhãn để kiểm dấu `*` (`EP-TC25`) hay ô để điền sẵn từ hồ sơ (`EP-TC32`). Các ca kiểm tra tham số `shipping_address` của Backend đã được thực thi ở bộ API HW02. |
| `EP-TC01`, `EP-TC02`, `EP-TC15`, `EP-TC16` | 4 | **Trùng lớp tương đương với các kịch bản Web UI đã chọn:** `EP-TC01` (2 sản phẩm hợp lệ) đã chuyển sang luồng UI `FR08-EP-TC22` và `FR08-EP-TC23`; `EP-TC02` (số lượng `>= 2`, kiểm tra R2 xóa giỏ) cùng nhóm kiểm tra tạo đơn & xóa giỏ sau thanh toán với `FR08-EP-TC22`, `FR08-BV-TC01`, `FR08-EP-TC20` *(và tránh phụ thuộc lỗi nút "Thêm vào giỏ hàng" phải bấm 2 lần ở trang Chi tiết sản phẩm `FR-06`)*; `EP-TC15` (`999,999,999`₫) và `EP-TC16` (`0`₫) cùng cơ chế sửa ô `<input type="number">` gian lận giá (`BUG-004`) với `FR08-EP-TC14` (`1`₫) và `FR08-EP-TC17` (`-1`₫). |
| `EP-TC28`, `EP-TC29` | 2 | **Các mục quy chuẩn bố cục tĩnh phụ thuộc cùng nhóm `BUG-008`:** Kiểm tra thiếu Breadcrumb (`EP-TC28`) và thiếu thẻ `<h1>` (`EP-TC29`) trên `/checkout` — nhóm lỗi quy chuẩn giao diện `BUG-008` đã có `FR08-EP-TC21`, `FR08-EP-TC22`, `FR08-EP-TC30` và `FR08-EP-TC31` đại diện đa dạng. |
| `SR-TC02`, `SR-TC05` | 2 | **Kiểm thử đồng thời cấp mạng & lỗ hổng API liên endpoint ngoài trang `/checkout`:** `SR-TC02` bắn song song 2 HTTP request `POST /api/checkout` cùng mili-giây ở tầng mạng (trên UI nút submit bị `disabled={loading}` trong lúc chờ phản hồi, còn hệ quả đặt lặp lần 2 do không xóa giỏ đã được kiểm qua `FR08-EP-TC20`); `SR-TC05` (`BUG-007` — IDOR tại `GET /api/orders/:id`) là lỗ hổng API thuần vì ứng dụng Web người dùng không có màn hình gọi `GET /api/orders/:id`. |
