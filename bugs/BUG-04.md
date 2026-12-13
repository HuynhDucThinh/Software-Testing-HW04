# BUG-04 — [HW04][FR-14] Lỗ hổng bảo mật thiếu kiểm tra phân quyền Admin (RBAC) cho phép tài khoản role='user' truy cập Quản lý Danh mục

## Thông tin chung
- **Feature:** `FR-14` — Quản lý Danh mục (Category CRUD – Web Admin)
- **Test Case liên quan (bug chính):** `FR14-EP-TC28`
- **Mức độ nghiêm trọng (Severity):** `Critical` (Bảo mật — Broken Access Control)
- **Mức độ ưu tiên (Priority):** `High`
- **Thành phần:** Giao diện Web Admin `http://localhost:5174` (`frontend-admin/src/App.jsx`) và các API `POST/PUT/DELETE /api/categories` (`backend/server.js`)
- **Môi trường tái hiện (HW04):** Windows 11, Playwright 1.66.0 — tái hiện 3/3 trình duyệt:
  - Chromium (`reports/FR14_chromium_20261212T204241/`)
  - Firefox (`reports/FR14_firefox_20261212T204322/`)
  - WebKit (`reports/FR14_webkit_20261212T204500/`)
- **Yêu cầu liên quan:** `README.md` FR-12 (dòng 174–180): phân hệ Admin và các API thay đổi dữ liệu danh mục chỉ dành cho tài khoản có `role = 'admin'`; SEC-03 (dòng 280): phải kiểm tra `role = 'admin'` trong Token, không chỉ kiểm tra sự tồn tại của Token.
- **Đối chiếu HW02:** Hồi quy từ `BUG-009` (nội dung kế thừa từ báo cáo HW02 của sinh viên `23120199`)

## Các bước tái hiện
1. Đăng nhập tài khoản người dùng thường (`role = 'user'`) qua `POST /api/login` để lấy JWT `token_user`.
2. Mở cổng Web Admin `http://localhost:5174` với `localStorage.setItem("adminToken", token_user)`.
3. Bấm vào mục **"Danh mục"** trên thanh điều hướng bên trái và quan sát màn hình Quản lý Danh mục.

## Kết quả mong đợi (theo đặc tả)
- Giao diện Web Admin phải xác minh vai trò `role === 'admin'`, chặn truy cập và buộc quay về màn hình `Admin Login`, không hiển thị trang Quản lý Danh mục đối với tài khoản thường.
- Các API `POST`, `PUT`, `DELETE /api/categories` phải từ chối truy cập với mã `HTTP 403 Forbidden` khi JWT không mang `role = 'admin'`.

## Kết quả thực tế
- Trên cả 3 trình duyệt (Chromium, Firefox, WebKit), tài khoản `role = 'user'` vào thẳng được bảng điều khiển `EShop Admin`, mở được tab **"Quản lý Danh mục"**, xem toàn bộ 3 danh mục và thấy đầy đủ form **"Thêm mới"** cùng các nút **"Xóa"**.
- Phía Backend cũng chỉ kiểm tra chữ ký JWT hợp lệ mà không kiểm tra `role`, cho phép token người dùng thường thêm/sửa/xóa trực tiếp bảng `categories`.

**Assertion Fail:**
`Error: Tài khoản role="user" phải bị đẩy về màn hình Admin Login`

**Quan sát thực tế:**
`API=mount-with-user-JWT | UI_rows=3 | DB_rows=3 | dialog="(none)" | note=categoryTabAccessibleByRegularUser=true`

## Nguyên nhân gốc
- `frontend-admin/src/App.jsx` (dòng 7, 34–59, 188): Khi ứng dụng khởi chạy với `adminToken` trong `localStorage`, component chỉ kiểm tra `if (!token)` mà không giải mã hoặc gọi API xác minh `role === 'admin'`.
- `backend/server.js` (dòng 104–114, 253–282): Các route `POST`, `PUT`, `DELETE /api/categories` chỉ gắn middleware `authenticateToken` mà thiếu kiểm tra `if (req.user.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });`.

## Bằng chứng ảnh chụp (Playwright)
![BUG-04 — Tài khoản role=user mở được trang Quản lý Danh mục trên Web Admin](https://github.com/HuynhDucThinh/Software-Testing-HW04/blob/main/bugs/evidence/FR14/FR14-EP-TC28.png?raw=true)

*(Tệp ảnh local: `bugs/evidence/FR14/FR14-EP-TC28.png`)*
