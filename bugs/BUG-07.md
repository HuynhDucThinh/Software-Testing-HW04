# BUG-07 — [HW04][FR-14] Giao diện Quản lý Danh mục thiếu nhãn đánh dấu `*` cho trường bắt buộc và thiếu Empty State khi bảng trống

## Thông tin chung
- **Feature:** `FR-14` — Quản lý Danh mục (Category CRUD – Web Admin)
- **Test Case liên quan (bug chính):** `FR14-EP-TC30`, `FR14-OB-TC01`
- **Mức độ nghiêm trọng (Severity):** `Medium` (UI/UX)
- **Mức độ ưu tiên (Priority):** `Medium`
- **Thành phần:** Giao diện Web Admin `http://localhost:5174` — tab Quản lý Danh mục (`frontend-admin/src/App.jsx`)
- **Môi trường tái hiện (HW04):** Windows 11, Playwright 1.66.0 — tái hiện 3/3 trình duyệt:
  - Chromium (`reports/FR14_chromium_20261212T204241/`)
  - Firefox (`reports/FR14_firefox_20261212T204322/`)
  - WebKit (`reports/FR14_webkit_20261212T204500/`)
- **Yêu cầu liên quan:** `README.md` FR-14 (dòng 189: tên danh mục là bắt buộc), FR-22 (dòng 252: tất cả trường bắt buộc phải có ký hiệu `*` bên cạnh nhãn), FR-24 (dòng 269: trang trống Empty State phải có icon/hình minh họa và thông báo thân thiện).
- **Đối chiếu HW02:** Hồi quy từ `BUG-013` (nội dung kế thừa từ báo cáo HW02 của sinh viên `23120199`)

## Các bước tái hiện
1. Đăng nhập Web Admin `http://localhost:5174` bằng tài khoản `admin@eshop.com` và mở tab **"Danh mục"**.
2. Quan sát khu vực form thêm danh mục mới để kiểm tra thẻ `<label>` và ký hiệu dấu `*` (`FR14-EP-TC30`).
3. Lần lượt bấm nút **"Xóa"** trên cả 3 danh mục mặc định (`#1`, `#2`, `#3`) để đưa danh sách về `0` bản ghi và quan sát vùng hiển thị bảng (`FR14-OB-TC01`).

## Kết quả mong đợi (theo đặc tả)
- Ô nhập tên danh mục bắt buộc phải có thẻ `<label>` hiển thị rõ ràng kèm dấu `*` bên cạnh (`FR-22`).
- Khi danh sách có `0` danh mục, giao diện phải hiển thị trạng thái trống (**Empty State**) gồm icon/hình minh họa (`svg`/`img`) và thông báo hướng dẫn thân thiện (`FR-24`).

## Kết quả thực tế
- Form thêm danh mục chỉ có thẻ `<input placeholder="Tên danh mục mới">` và nút `"Thêm mới"`, hoàn toàn không có thẻ `<label>` và không có dấu `*` (`requiredAsteriskLabels=0`).
- Khi xóa hết danh mục về `0` bản ghi, giao diện chỉ còn khung bảng trống với dòng tiêu đề cột (`ID`, `Tên Danh Mục`, `Hành Động`), không có icon/hình minh họa và không có thông báo Empty State (`emptyStateGraphics=0, emptyStateMsg=0`).

**Assertion Fail:**
- `FR14-EP-TC30`: `Error: Form phải có thẻ <label> đánh dấu * cho trường Tên danh mục bắt buộc`
- `FR14-OB-TC01`: `Error: Khi danh sách trống (0 bản ghi) phải có icon/hình minh họa Empty State (FR-24)`

**Quan sát thực tế:**
- `FR14-EP-TC30`: `API=GET-only | UI_rows=3 | DB_rows=3 | dialog="(none)" | note=requiredAsteriskLabels=0`
- `FR14-OB-TC01`: `API=DELETE-all-3-seed-categories | UI_rows=0 | DB_rows=0 | dialog="(none)" | note=emptyStateGraphics=0, emptyStateMsg=0`

## Nguyên nhân gốc
- `frontend-admin/src/App.jsx` (dòng 297–308): Form thêm danh mục chỉ khai báo `<input>` kèm `placeholder` và `<button>`, không khai báo phần tử `<label>` có ký hiệu `*`.
- `frontend-admin/src/App.jsx` (dòng 309–333): Phần thân bảng `<tbody>` chỉ gọi `categories.map(...)` mà không có nhánh điều kiện `categories.length === 0` để render Empty State (icon + thông báo hướng dẫn).

## Bằng chứng ảnh chụp (Playwright)
![BUG-07 — Form thêm danh mục thiếu nhãn label kèm dấu sao bắt buộc (FR14-EP-TC30)](https://github.com/HuynhDucThinh/Software-Testing-HW04/blob/main/bugs/evidence/FR14/FR14-EP-TC30.png?raw=true)

![BUG-07 — Bảng trống không có Empty State khi xóa hết về 0 danh mục (FR14-OB-TC01)](https://github.com/HuynhDucThinh/Software-Testing-HW04/blob/main/bugs/evidence/FR14/FR14-OB-TC01.png?raw=true)

*(Tệp ảnh local: `bugs/evidence/FR14/FR14-EP-TC30.png`, `bugs/evidence/FR14/FR14-OB-TC01.png`)*
