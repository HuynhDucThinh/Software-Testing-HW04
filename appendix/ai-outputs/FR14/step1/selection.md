# Lựa chọn Test Cases Tự động hóa Web Admin UI — `FR-14` (Quản lý Danh mục)

- **Nguồn đối chiếu:** `appendix/hw02_baseline_tcs.json` (trích từ 50 TC `FR-14` của HW02 — MSSV `23120199`).
- **Tệp dữ liệu Data-Driven:** `data/FR14.json` (**15 Test Cases**, vượt mức tối thiểu ≥ 12 TC của đề bài).
- **Cổng giao diện mục tiêu:** Web Admin `http://localhost:5174` (`frontend-admin/src/App.jsx`).
- **Cơ chế cô lập dữ liệu:** Trước mỗi TC, fixture đối chiếu `GET /api/categories` với 3 danh mục seed (`#1 Điện thoại`, `#2 Laptop`, `#3 Phụ kiện`): nếu 3 danh mục gốc còn nguyên thì xóa nhanh các danh mục phát sinh `id > 3`; nếu TC trước vừa xóa chạm vào danh mục gốc thì tự động gọi `resetDb()` khôi phục CSDL sạch.
- **Trạng thái duyệt hiện tại:** `AI suy ra – chờ SV duyệt` (cần sinh viên rà soát và chốt `"SV đã duyệt"` trước khi sang Bước 3 sinh `FR14.spec.ts`).

---

## 1. Thống kê phân bố 15 Test Cases đã chọn

| Phân loại | Số lượng | Danh sách mã TC |
|---|---:|---|
| **Positive** | 5 | `FR14-EP-TC29`, `FR14-EP-TC33`, `FR14-EP-TC18`, `FR14-SR-TC02`, `FR14-EP-TC30` |
| **Negative** | 5 | `FR14-EP-TC31`, `FR14-EP-TC13`, `FR14-EP-TC17`, `FR14-EP-TC23`, `FR14-EP-TC28` |
| **Boundary (BVA)** | 4 | `FR14-BV-TC01` (`LB = 1`), `FR14-BV-TC04` (`UB = 255`), `FR14-BV-TC05` (`UB + 1 = 256`), `FR14-OB-TC01` (`LB_out = 0`) |
| **Edge (EG)** | 1 | `FR14-SR-TC01` (Khoảng trắng đầu/cuối & trùng tên khác hoa/thường) |
| **Tổng cộng** | **15** | **6 ca từng Pass ở HW02 + 9 ca từng Fail ở HW02** |

> Quy ước phân loại (nhất quán với `FR-03`): dữ liệu vào hợp lệ / kiểm tra thuộc tính giao diện dưới phiên Admin hợp lệ → **Positive**; dữ liệu vi phạm ràng buộc / trái quyền / vi phạm toàn vẹn khóa ngoại → **Negative**; điểm biên độ dài & biên số lượng đầu ra → **Boundary**; ca đoán lỗi chuẩn hóa chuỗi thực tế → **Edge**.

---

## 2. Bảng chi tiết 15 Test Cases được chọn vào `data/FR14.json`

| # | Mã TC (`tc_id`) | Loại | Kỹ thuật | KQ HW02 | Bug HW02 | Mô tả & Oracle giao diện Web Admin (`ui_oracle`) | Lý do chọn & Ghi chú giả định |
|---:|---|---|---|---|---|---|---|
| 1 | `FR14-EP-TC29` | Positive | EP | Pass | — | Nhập `"Thiết bị gia dụng thông minh"` → bấm `"Thêm mới"` → bảng tăng 3→4 dòng, CSDL có bản ghi mới; bấm `"Xóa"` dòng vừa tạo → biến mất khỏi bảng & CSDL (về 3 dòng). | Kịch bản E2E cốt lõi kiểm tra trọn luồng Thêm → Xem → Xóa trên Web Admin (`FR-14` dòng 188). |
| 2 | `FR14-EP-TC33` | Positive | EP | Pass | — | Nút `"Thêm mới"` có màu nền xanh dương (`B > R, B > G`); nút `"Xóa"` có màu nền đỏ (`R > G, R > B`). | Ca đối chứng Pass kiểm tra quy chuẩn màu sắc hành động chính / phá hủy (`FR-21` dòng 245). |
| 3 | `FR14-EP-TC18` | Positive | EP | Pass | — | Thêm danh mục `<img src=x onerror=alert(1)>` → không lỗi 500, không bật `alert('1')`, chuỗi hiển thị dạng text an toàn trên bảng. | Kiểm tra cơ chế React escape chống Stored XSS trên bảng danh mục (`SEC-04`). |
| 4 | `FR14-SR-TC02` | Positive | EG | Pass | — | Thêm `"Ẩm thực Việt & Đồ uống (Đặc sản) 🍜"` → lưu nguyên vẹn UTF-8 trong CSDL và hiển thị khớp trên bảng UI. | Kiểm tra tương thích tiếng Việt có dấu, ký tự đặc biệt và Emoji. |
| 5 | `FR14-EP-TC30` | Positive | EP | Fail | `BUG-013` | Form thêm danh mục có nhãn `<label>` kèm ký hiệu dấu `*` cho trường Tên danh mục bắt buộc. | Kiểm tra quy chuẩn đánh dấu trường bắt buộc (`FR-14` dòng 189, `FR-22` dòng 252). |
| 6 | `FR14-EP-TC31` | Negative | EP | Fail | `BUG-010` | Để trống ô `"Tên danh mục mới"` (`""`) bấm `"Thêm mới"` → chặn submit hoặc báo lỗi; bảng & CSDL giữ nguyên 3 dòng. | Kiểm tra trực tiếp yêu cầu *"Tên danh mục là bắt buộc, không được để trống"* (`FR-14` dòng 189). |
| 7 | `FR14-EP-TC13` | Negative | EP | Fail | `BUG-010` | Nhập 5 khoảng trắng (`"     "`) bấm `"Thêm mới"` → từ chối tạo danh mục; bảng & CSDL giữ nguyên 3 dòng. | Kiểm tra chuỗi toàn khoảng trắng (**Giả định Q2** kế thừa HW02). |
| 8 | `FR14-EP-TC17` | Negative | EP | Fail | `BUG-010` | Nhập `"Điện thoại"` (trùng danh mục `#1`) bấm `"Thêm mới"` → từ chối và báo lỗi trùng tên; số dòng `"Điện thoại"` vẫn là 1. | Kiểm tra chống tạo danh mục trùng lặp trên UI (**Giả định Q3** kế thừa HW02). |
| 9 | `FR14-EP-TC23` | Negative | EP | Fail | `BUG-011` | Bấm `"Xóa"` tại dòng `#1 Điện thoại` (đang có 2 sản phẩm tham chiếu) → từ chối xóa, thông báo lỗi ràng buộc; `#1` vẫn còn. | Kiểm tra toàn vẹn tham chiếu Danh mục – Sản phẩm khi xóa trên UI (`R5/Q5` kế thừa HW02). |
| 10 | `FR14-EP-TC28` | Negative | EP | Fail | `BUG-009` | Truy cập Web Admin (`:5174`) với token tài khoản `role='user'` → bị chặn hoặc buộc về `Admin Login`, không mở được tab Quản lý Danh mục. | Kiểm tra phân quyền RBAC trên Web Admin (`FR-12` dòng 176–180, `SEC-03`). |
| 11 | `FR14-BV-TC01` | Boundary | BVA | Pass | — | Biên dưới hợp lệ `LB = 1` ký tự (`"A"`) → thêm thành công, xuất hiện trên bảng UI và trong `GET /api/categories`. | Kiểm tra điểm biên tối thiểu độ dài tên danh mục. |
| 12 | `FR14-BV-TC04` | Boundary | BVA | Pass | — | Biên trên hợp lệ `UB = 255` ký tự (`'A'×255`) → lưu đủ 255 ký tự không bị cắt cụt trong CSDL và hiển thị trên bảng UI. | Cặp biên trên phía chấp nhận (**Giả định Q1** kế thừa HW02). |
| 13 | `FR14-BV-TC05` | Boundary | BVA | Fail | — *(Q1/Q8)* | Vượt biên trên `UB + 1 = 256` ký tự (`'A'×256`) → bị chặn hoặc báo lỗi, không lưu bản ghi 256 ký tự. | **Giả định Q1/Q8 (HW02):** đặc tả `FR-14` không nêu trực tiếp cận trên 255; nếu Fail chỉ ghi nhận **câu hỏi mở, không lập bug**. |
| 14 | `FR14-OB-TC01` | Boundary | BVA | Fail | `BUG-013` | Xóa hết toàn bộ danh mục về `0` bản ghi → API trả `[]` và UI hiển thị **Empty State** có icon/hình minh họa (`svg`/`img`) + thông báo hướng dẫn. | Kiểm tra biên đầu ra rỗng (`LB_out = 0`) kết hợp chuẩn `FR-24` (README dòng 269). |
| 15 | `FR14-SR-TC01` | Edge | EG | Fail | `BUG-010` | Nhập `"  điện thoại  "` bấm `"Thêm mới"` → chuẩn hóa `trim()` và từ chối trùng tên không phân biệt hoa/thường; giữ nguyên 3 danh mục. | Edge case thực tế khi quản trị viên gõ dư khoảng trắng / khác chữ hoa–thường. |

---

## 3. Các giả định giao diện (`assumptions`) cần Sinh viên duyệt

Trong `data/FR14.json`, các tham số định vị và từ khóa giao diện được tách vào khối `assumptions`:
- `admin_base_url`: `"http://localhost:5174"`
- `login_heading`: `"Admin Login"`, `sidebar_category_tab_text`: `"Danh mục"`, `category_section_heading`: `"Quản lý Danh mục"`
- `category_input_placeholder`: `"Tên danh mục mới"`, `add_button_text`: `"Thêm mới"`, `delete_button_text`: `"Xóa"`
- `seed_categories`: `[#1 Điện thoại, #2 Laptop, #3 Phụ kiện]`
- `empty_state_text_regex`: `"Chưa có danh mục|Danh sách trống|Không có danh mục"`
- `error_message_keywords`: `["Lỗi", "bắt buộc", "không được để trống", "đã tồn tại", "trùng", "sản phẩm"]`

---

## 4. Lý do loại trừ / không tự động hóa Web UI cho 35 TC còn lại của HW02

| Nhóm / Mã TC HW02 | Số lượng | Lý do không đưa vào kịch bản Web Admin UI (`FR14.spec.ts`) |
|---|---:|---|
| `EP-TC04`, `EP-TC10`, `EP-TC25`, `EP-TC26`, `EP-TC27` | 5 | **Không có giao diện Sửa (`PUT`) trên Web Admin:** Đặc tả `FR-14` (dòng 188: *"Admin có thể Thêm / Xem / Xóa danh mục"*) và `frontend-admin/src/App.jsx` chỉ cài đặt Thêm và Xóa, hoàn toàn không có nút hay form Sửa danh mục trên giao diện. Chỉ kiểm thử được ở tầng API `PUT /api/categories/:id`. |
| `EP-TC05`, `EP-TC06`, `EP-TC07`, `EP-TC12`, `EP-TC15`, `EP-TC16` | 6 | **Thuần giao thức HTTP / JSON Payload:** Kiểm tra thiếu header `Authorization`, sai tiền tố `Bearer`, hoặc truyền kiểu dữ liệu JSON phi chuỗi (`{}` thiếu khóa, số nguyên `12345`, `null`) — ô `<input type="text">` trên trình duyệt luôn gửi chuỗi string. |
| `EP-TC19`, `EP-TC20`, `EP-TC21`, `EP-TC22`, `EP-TC24`, `BV-TC10` | 6 | **Không thể bấm Xóa ID không tồn tại trên bảng UI:** Bảng danh mục trên Web Admin chỉ render nút `"Xóa"` cho các dòng danh mục đang có thật trong mảng `categories`, nên người dùng không thể thao tác UI để gửi `DELETE` tới ID `999999`, `0`, `-5`, `"abc"` hay xóa lặp lần 2 cùng một dòng đã biến mất. |
| `EP-TC01`, `EP-TC02`, `EP-TC03` | 3 | Ba ca API cơ bản (`GET`, `POST`, `DELETE`) đã được bao phủ trọn vẹn trên giao diện Web Admin qua kịch bản E2E `FR14-EP-TC29`. |
| `EP-TC08`, `EP-TC09` | 2 | Hai ca gọi thẳng API bằng token `role='user'` — trên giao diện Web Admin đã được đại diện bao phủ bởi `FR14-EP-TC28`. |
| `EP-TC11`, `EP-TC14` | 2 | `EP-TC11` (API tên rỗng `""`) trùng trực tiếp với ca UI `FR14-EP-TC31`; `EP-TC14` (300 ký tự, Q1/Q8) trùng nhóm vượt biên trên với `FR14-BV-TC05` (`256` ký tự). |
| `EP-TC32`, `EP-TC34` | 2 | Các mục kiểm tra bố cục tĩnh phụ (vị trí vùng lỗi khi form vốn chưa có vùng lỗi, ngôn ngữ tiếng Anh trên menu chung toàn Admin) — đã có `FR14-EP-TC30`, `FR14-EP-TC33` và `FR14-OB-TC01` đại diện cho nhóm `BUG-013`. |
| `BV-TC02`, `BV-TC03`, `BV-TC06`, `BV-TC07`, `BV-TC08`, `BV-TC09` | 6 | Các điểm cận trong (`LB+1 = 2`, `UB-1 = 254` ký tự, và xóa theo thứ tự ID `1, 2, 4, 5` trên fixture 5 danh mục rỗng) — đã có cặp biên chính `BV-TC01` (`1`), `BV-TC04` (`255`), `BV-TC05` (`256`) và luồng xóa `EP-TC29`, `OB-TC01` đại diện. |
| `SR-TC03`, `SR-TC04`, `SR-TC05` | 3 | Các ca mở rộng tầng CSDL/đồng thời (SQL Injection payload API, gửi song song 2 HTTP request race condition `Promise.all`, đối chiếu liên bảng API sản phẩm) — trên UI đã có `FR14-EP-TC18` (XSS) và `FR14-EP-TC23` (ràng buộc sản phẩm–danh mục) đại diện. |
