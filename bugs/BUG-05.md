# BUG-05 — [HW04][FR-14] Thiếu kiểm tra hợp lệ trường tên danh mục (chấp nhận tên rỗng, toàn khoảng trắng, không trim và trùng tên)

## Thông tin chung
- **Feature:** `FR-14` — Quản lý Danh mục (Category CRUD – Web Admin)
- **Test Case liên quan (bug chính):** `FR14-EP-TC31`, `FR14-EP-TC13`, `FR14-EP-TC17`, `FR14-SR-TC01`
- **Mức độ nghiêm trọng (Severity):** `Major (High)`
- **Mức độ ưu tiên (Priority):** `High`
- **Thành phần:** Form Quản lý Danh mục trên `http://localhost:5174` (`frontend-admin/src/App.jsx`) và API `POST /api/categories` (`backend/server.js`)
- **Môi trường tái hiện (HW04):** Windows 11, Playwright 1.66.0 — tái hiện 3/3 trình duyệt:
  - Chromium (`reports/FR14_chromium_20261212T204241/`)
  - Firefox (`reports/FR14_firefox_20261212T204322/`)
  - WebKit (`reports/FR14_webkit_20261212T204500/`)
- **Yêu cầu liên quan:** `README.md` FR-14 (dòng 188–189): *"Tên danh mục là bắt buộc, không được để trống"*; FR-22 (dòng 252–255); giả định chuẩn hóa chuỗi khoảng trắng & chống trùng lặp tên danh mục (`Q2`, `Q3` kế thừa từ HW02).
- **Đối chiếu HW02:** Hồi quy từ `BUG-010` (nội dung kế thừa từ báo cáo HW02 của sinh viên `23120199`)

## Các bước tái hiện
1. Đăng nhập Web Admin `http://localhost:5174` bằng tài khoản `admin@eshop.com`, mở tab **"Danh mục"**.
2. Để trống ô **"Tên danh mục mới"** (`""`) rồi bấm **"Thêm mới"** (`FR14-EP-TC31`).
3. Nhập chuỗi 5 dấu cách (`"     "`) rồi bấm **"Thêm mới"** (`FR14-EP-TC13`).
4. Nhập `"Điện thoại"` (trùng danh mục `#1` đang tồn tại) hoặc `"  điện thoại  "` (dư khoảng trắng hai đầu và khác hoa/thường) rồi bấm **"Thêm mới"** (`FR14-EP-TC17`, `FR14-SR-TC01`).

## Kết quả mong đợi (theo đặc tả)
- Khi ô nhập trống hoặc chỉ gồm khoảng trắng, giao diện phải chặn gửi request / báo lỗi và Backend phải từ chối (`HTTP 400 Bad Request`), giữ nguyên 3 danh mục gốc.
- Khi nhập tên trùng với danh mục đã có (sau khi `trim()` và không phân biệt chữ hoa/thường), hệ thống phải từ chối (`HTTP 400/409`) và báo lỗi trùng tên.

## Kết quả thực tế
- Trên cả 3 trình duyệt, form không kích hoạt HTML5 validation (`html5Valid=true`) và không hiển thị thông báo lỗi.
- Backend trả về `HTTP 200 OK` cho tất cả 4 trường hợp, chèn trực tiếp bản ghi tên rỗng `""`, bản ghi toàn khoảng trắng `"     "`, và các bản ghi trùng tên `"Điện thoại"` / `"  điện thoại  "` làm bảng tăng từ 3 lên 4 dòng.

**Assertion Fail:**
`Error: Backend phải từ chối dữ liệu không hợp lệ bằng mã HTTP 4xx`

**Quan sát thực tế:**
`API=POST=200 | UI_rows=4 | DB_rows=4 | dialog="(none)" | note=html5Valid=true, inlineErr=false`

## Nguyên nhân gốc
- `frontend-admin/src/App.jsx` (dòng 142–151, 298–307): Hàm `handleCategorySubmit` không kiểm tra `newCategory.trim()` trước khi gọi API, và thẻ `<input placeholder="Tên danh mục mới">` không có thuộc tính `required`.
- `backend/server.js` (dòng 253–259): `POST /api/categories` lấy thẳng `const { name } = req.body` chèn vào `INSERT INTO categories (name) VALUES (?)` mà không kiểm tra rỗng, không `.trim()` và không kiểm tra trùng tên.
- `backend/database.js` (dòng 25–28): Bảng `categories` khai báo `name TEXT` không có ràng buộc `NOT NULL` hay `UNIQUE`.

## Bằng chứng ảnh chụp (Playwright)
![BUG-05 — Web Admin tạo dòng danh mục có cột Tên trống rỗng (FR14-EP-TC31)](https://github.com/HuynhDucThinh/Software-Testing-HW04/blob/main/bugs/evidence/FR14/FR14-EP-TC31.png?raw=true)

![BUG-05 — Web Admin cho phép tạo trùng danh mục Điện thoại lần 2 (FR14-EP-TC17)](https://github.com/HuynhDucThinh/Software-Testing-HW04/blob/main/bugs/evidence/FR14/FR14-EP-TC17.png?raw=true)

*(Tệp ảnh local: `bugs/evidence/FR14/FR14-EP-TC31.png`, `bugs/evidence/FR14/FR14-EP-TC17.png`)*
