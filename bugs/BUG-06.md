# BUG-06 — [HW04][FR-14] Cho phép xóa danh mục đang có sản phẩm tham chiếu gây mồ côi dữ liệu sản phẩm

## Thông tin chung
- **Feature:** `FR-14` — Quản lý Danh mục (Category CRUD – Web Admin)
- **Test Case liên quan (bug chính):** `FR14-EP-TC23`
- **Mức độ nghiêm trọng (Severity):** `Major (High)` (Toàn vẹn dữ liệu — Foreign Key Integrity)
- **Mức độ ưu tiên (Priority):** `High`
- **Thành phần:** Bảng Quản lý Danh mục trên `http://localhost:5174` và API `DELETE /api/categories/:id` (`backend/server.js`)
- **Môi trường tái hiện (HW04):** Windows 11, Playwright 1.66.0 — tái hiện 3/3 trình duyệt:
  - Chromium (`reports/FR14_chromium_20261212T204241/`)
  - Firefox (`reports/FR14_firefox_20261212T204322/`)
  - WebKit (`reports/FR14_webkit_20261212T204500/`)
- **Yêu cầu liên quan:** `README.md` FR-14 (dòng 186–190) & FR-15 (dòng 197: danh mục của sản phẩm bắt buộc thuộc danh sách có sẵn); ràng buộc toàn vẹn tham chiếu Danh mục – Sản phẩm (`R5/Q5` kế thừa từ HW02).
- **Đối chiếu HW02:** Hồi quy từ `BUG-011` (nội dung kế thừa từ báo cáo HW02 của sinh viên `23120199`)

## Các bước tái hiện
1. Trên CSDL chuẩn (danh mục `#1 Điện thoại` đang được tham chiếu bởi 2 sản phẩm `#1 iPhone 15 Pro Max` và `#2 Samsung Galaxy S24 Ultra` có `category_id = 1`), đăng nhập Web Admin `http://localhost:5174` và mở tab **"Danh mục"**.
2. Bấm nút **"Xóa"** tại dòng `#1 Điện thoại`.
3. Kiểm tra lại bảng danh mục trên giao diện và đối chiếu `GET /api/categories`, `GET /api/products`.

## Kết quả mong đợi (theo đặc tả)
- Hệ thống phải kiểm tra ràng buộc tham chiếu với bảng `products`, từ chối xóa danh mục đang có sản phẩm (`HTTP 400/409`), hiển thị thông báo lỗi trên giao diện và giữ nguyên dòng `#1 Điện thoại`.

## Kết quả thực tế
- Trên cả 3 trình duyệt, `DELETE /api/categories/1` trả về `HTTP 200 OK` và xóa mất dòng `#1 Điện thoại` khỏi bảng (còn 2 dòng `#2 Laptop`, `#3 Phụ kiện`).
- Kiểm tra `GET /api/products` ngay sau đó ghi nhận **2 sản phẩm vẫn mang `category_id = 1`** trỏ tới danh mục đã bị xóa (`orphanedProductsWithCategoryId1=2`), gây mồ côi dữ liệu sản phẩm.

**Assertion Fail:**
`Error: Không được trả 2xx khi xóa danh mục #1 đang có sản phẩm tham chiếu`

**Quan sát thực tế:**
`API=DELETE=200 | UI_rows=2 | DB_rows=2 | dialog="(none)" | note=orphanedProductsWithCategoryId1=2`

## Nguyên nhân gốc
- `backend/server.js` (dòng 273–282): Endpoint `DELETE /api/categories/:id` chạy thẳng lệnh `DELETE FROM categories WHERE id = ?` mà không kiểm tra `SELECT COUNT(*) FROM products WHERE category_id = ?`.
- `backend/database.js` (dòng 66–73): Bảng `products` khai báo cột `category_id INTEGER` nhưng không khai báo ràng buộc khóa ngoại `FOREIGN KEY (category_id) REFERENCES categories(id)` và không bật `PRAGMA foreign_keys = ON`.

## Bằng chứng ảnh chụp (Playwright)
![BUG-06 — Danh mục #1 Điện thoại bị xóa mất dù đang có 2 sản phẩm tham chiếu](https://github.com/HuynhDucThinh/Software-Testing-HW04/blob/main/bugs/evidence/FR14/FR14-EP-TC23.png?raw=true)

*(Tệp ảnh local: `bugs/evidence/FR14/FR14-EP-TC23.png`)*
