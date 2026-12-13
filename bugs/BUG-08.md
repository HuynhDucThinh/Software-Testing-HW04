# BUG-08 — [HW04][FR-08] Lỗ hổng bảo mật Gian lận tổng tiền thanh toán: giao diện cho phép gõ sửa trực tiếp tổng tiền và Backend không tự tính lại từ CSDL

## Thông tin chung
- **Feature:** `FR-08` — Thanh toán (Checkout – Web User)
- **Test Case liên quan (bug chính):** `FR08-EP-TC24`, `FR08-EP-TC14`, `FR08-EP-TC15`, `FR08-EP-TC16`, `FR08-EP-TC17`, `FR08-SR-TC01`
- **Mức độ nghiêm trọng (Severity):** `Critical` (Bảo mật & Logic nghiệp vụ — Price Tampering)
- **Mức độ ưu tiên (Priority):** `High`
- **Thành phần:** Trang `http://localhost:5173/checkout` (`frontend-web/src/pages/Checkout.jsx`) và API `POST /api/checkout` (`backend/server.js`)
- **Môi trường tái hiện (HW04):** Windows 11, Playwright 1.66.0 — tái hiện 3/3 trình duyệt:
  - Chromium (`reports/FR08_chromium_20261213T220831/`)
  - Firefox (`reports/FR08_firefox_20261213T220905/`)
  - WebKit (`reports/FR08_webkit_20261213T221024/`)
- **Yêu cầu liên quan:** `README.md` FR-08 (dòng 105): *"Tổng tiền thanh toán được tính tự động từ giỏ hàng và không cho phép người dùng chỉnh sửa trực tiếp"*; (dòng 107): *"Backend phải tự tính lại tổng tiền; không chấp nhận giá trị total_amount do client gửi lên"*; giả định `Q2` kế thừa từ HW02.
- **Đối chiếu HW02:** Hồi quy từ `BUG-004` (nội dung kế thừa từ báo cáo HW02 của sinh viên `23120199`)

## Các bước tái hiện
1. Đăng nhập tài khoản người dùng trên `http://localhost:5173`, thêm sản phẩm `#1 iPhone 15 Pro Max` (`30,000,000`₫) vào giỏ hàng, sau đó vào **Giỏ hàng** → bấm **"Tiến hành thanh toán"** để sang `/checkout`.
2. Quan sát trường **"Tổng tiền thanh toán (VND):"** trên giao diện (`FR08-EP-TC24`).
3. Sửa trực tiếp giá trị trong ô tổng tiền thành `1`₫ (`FR08-EP-TC14`) hoặc số âm `-1`₫ (`FR08-EP-TC17`) rồi bấm **"Xác Nhận Thanh Toán"** và kiểm tra `GET /api/orders/my-orders`.
4. Hoặc giữ nguyên ô tổng tiền nhưng trước lúc người dùng bấm thanh toán, Admin cập nhật giá sản phẩm `#1` trong CSDL thành `30,050,000`₫, sau đó người dùng bấm **"Xác Nhận Thanh Toán"** (`FR08-SR-TC01`).

## Kết quả mong đợi (theo đặc tả)
- Trên giao diện `/checkout`, tổng tiền phải được tính tự động và chỉ hiển thị tĩnh hoặc `readOnly`/`disabled`, không tồn tại ô `<input>` cho phép người dùng tự gõ sửa.
- Backend bắt buộc phải tự truy vấn đơn giá sản phẩm mới nhất từ CSDL để tính lại tổng tiền thực tế (`30,000,000`₫ hoặc `30,050,000`₫ ở `SR-TC01`) hoặc từ chối request giả mạo (`4xx`), tuyệt đối không lưu số tiền `1`₫, `-1`₫ hay giá cũ do client gửi lên.

## Kết quả thực tế
- Trên cả 3 trình duyệt, giao diện `/checkout` render thẻ `<input type="number">` cho phép người dùng gõ sửa tổng tiền tùy ý (`is_editable=true`).
- Khi sửa thành `1`₫ hoặc `-1`₫ và bấm đặt hàng, Backend trả `HTTP 200 OK` và lưu trực tiếp đơn hàng trong CSDL với `total_amount = 1` hoặc `total_amount = -1` (mua sản phẩm 30 triệu với giá 1 đồng hoặc số âm).
- Khi Admin đã đổi giá sản phẩm `#1` lên `30,050,000`₫ trước lúc thanh toán (`FR08-SR-TC01`), Backend vẫn lưu đơn hàng theo giá cũ `30,000,000`₫ mà client gửi lên.

**Assertion Fail:**
- `FR08-EP-TC24`: `Error: Tổng tiền thanh toán trên /checkout không được phép có ô <input> cho người dùng chỉnh sửa trực tiếp (FR-08 dòng 105)`
- `FR08-EP-TC14` / `EP-TC17`: `Error: Backend bắt buộc phải tự tính lại đúng tổng tiền thực của giỏ hàng, tuyệt đối không lưu số tiền gian lận từ client (FR-08 dòng 107, Q2)`
- `FR08-SR-TC01`: `Error: Backend phải tự tính tổng tiền đơn hàng theo giá sản phẩm mới nhất trong CSDL thay vì dùng giá cũ từ client (FR-08 dòng 107, R1)`

**Quan sát thực tế:**
- `FR08-EP-TC14`: `API=200 | orders=0->1 | latest_total=1 | note=real_total=30000000,tampered_input=1`
- `FR08-EP-TC17`: `API=200 | orders=0->1 | latest_total=-1 | note=real_total=30000000,tampered_input=-1`
- `FR08-SR-TC01`: `API=200 | orders=0->1 | latest_total=30000000 | note=old_price=30000000,db_new_price=30050000`

## Nguyên nhân gốc
- `frontend-web/src/pages/Checkout.jsx` (dòng 14, 91–103): Khai báo state `editableTotal` gắn vào `<input type="number" value={editableTotal} onChange={...} />` và gửi thẳng `total_amount: finalAmount` lên API.
- `backend/server.js` (dòng 301–313): Handler `POST /api/checkout` lấy trực tiếp `const { total_amount, shipping_address } = req.body` chèn thẳng vào `INSERT INTO orders ...` mà không đọc lại danh sách sản phẩm hay đơn giá thực trong CSDL.

## Bằng chứng ảnh chụp (Playwright)
![BUG-08 — Giao diện /checkout có ô input cho phép sửa trực tiếp tổng tiền thành 1 đồng (FR08-EP-TC14)](https://github.com/HuynhDucThinh/Software-Testing-HW04/blob/main/bugs/evidence/FR08/FR08_BUG004_EP-TC14_tampered_1vnd.png?raw=true)

![BUG-08 — Ô input type=number cho phép chỉnh sửa tổng tiền (FR08-EP-TC24)](https://github.com/HuynhDucThinh/Software-Testing-HW04/blob/main/bugs/evidence/FR08/FR08_BUG004_EP-TC24_editable_total.png?raw=true)

*(Tệp ảnh local: `bugs/evidence/FR08/FR08_BUG004_EP-TC14_tampered_1vnd.png`, `bugs/evidence/FR08/FR08_BUG004_EP-TC24_editable_total.png`, `bugs/evidence/FR08/FR08_BUG004_SR-TC01_stale_price.png`)*
