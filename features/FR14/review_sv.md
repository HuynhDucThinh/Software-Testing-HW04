# Review script AI — `FR-14` (Bước 5/7)

- **Đối tượng review:** `tests/FR14.spec.ts` + `tests/pages/admin-category.page.ts` bản AI gốc (`81e210e`, đóng băng tại `appendix/ai-outputs/FR14/step3/` và `step2/`).
- **Căn cứ:** kết quả Lượt thử 1 (`features/FR14/RUN.md`: 3 trình duyệt đều 6 Pass / 9 Fail / 0 Blocked) và đối chiếu mã nguồn.

## 1. Ghi nhận nguồn phát hiện (trung thực)

Danh sách 4 điểm dưới đây do **AI rà soát tĩnh mã nguồn theo yêu cầu của sinh viên** sau Lượt thử 1; sinh viên kiểm tra đối chiếu và chỉ đạo thực hiện sửa.

## 2. Danh sách lỗi và cách sửa

| # | Lỗi | Nguồn | Vị trí | Cách sửa |
|---|---|---|---|---|
| 1 | Dùng `expect.poll(...).catch(() => {})` nuốt lỗi (trái luật cấm `catch` rỗng của Skill v2) | AI rà soát, SV xác nhận | `tests/FR14.spec.ts` (`submitAddAndSettle`, `clickDeleteAndSettle`) | Thay bằng `waitUntilCondition()` trả `boolean` rõ ràng và ném `TimeoutError` nếu refresh timeout |
| 2 | `page.addInitScript` trong `gotoWithToken()` tự ghi đè lại `adminToken` mỗi lần trang reload | AI rà soát, SV xác nhận | `tests/pages/admin-category.page.ts` | Thêm cờ `sessionStorage.__hw04_admin_token_seeded` để chỉ nạp token 1 lần đầu |
| 3 | `FR14-EP-TC23` chưa đọc `GET /api/products` để ghi nhận số sản phẩm bị mồ côi khi danh mục `#1` bị xóa | AI rà soát, SV xác nhận | `tests/FR14.spec.ts` (`delete_referenced_category`) | Gọi `api.getProducts()` lọc `category_id === targetId` và ghi vào annotation `"Quan sát thực tế"` |
| 4 | Dead code (`gotoUnauthenticated`, `firstDeleteButton`) trong `AdminCategoryPage` không được gọi | AI rà soát, SV xác nhận | `tests/pages/admin-category.page.ts` | Dọn sạch 2 phương thức dư thừa |

## 3. Nhận xét tự soi của sinh viên 🔒

- **So sánh trước và sau khi sửa:** Nhờ áp dụng **Agent Skill v2** (đã cập nhật các bài học từ pilot `FR-03`), ngay ở Lượt thử 1 (`81e210e`), kịch bản `FR14.spec.ts` đã cho kết quả ổn định `6 Pass / 9 Fail / 0 Blocked` trên cả Chromium, Firefox và WebKit, không gặp lỗi vỡ locator hàng loạt như lượt đầu của `FR-03`. Thời gian chạy trên Chromium cũng giữ ở mức gọn (`24.3s` ở lượt thử → `23.6s` ở lượt chính thức sau commit `5/7a` `42d03ce`).
- **Đánh giá chất lượng chỉnh sửa (`5/7a`):** Mặc dù số lượng Pass/Fail trước và sau khi sửa không đổi, quá trình rà soát mã nguồn vẫn phát hiện và xử lý các điểm rủi ro ẩn: loại bỏ `expect.poll(...).catch(() => {})` có nguy cơ nuốt lỗi hạ tầng, gắn cờ `sessionStorage` cho `gotoWithToken()` để tránh tự ghi đè token nếu ứng dụng reload/logout, dọn sạch dead code trong `AdminCategoryPage`, và bổ sung đối chiếu chéo `GET /api/products` ở `FR14-EP-TC23` giúp ghi nhận trực tiếp `orphanedProductsWithCategoryId1=2` trong HTML Report làm bằng chứng thuyết phục cho lỗi khóa ngoại `BUG-06` (`BUG-011`).
- **Khả năng đọc hiểu và bảo trì:** Cơ chế cô lập dữ liệu `ensureCleanCategorySeed()` tự xóa nhanh các danh mục phát sinh (`id > 3`) qua API và chỉ gọi `resetDb()` khi danh mục gốc `#1..#3` bị xóa (như sau `EP-TC23` và `OB-TC01`) giúp bộ test vừa đảm bảo cô lập tuyệt đối vừa tối ưu tốc độ thực thi.

## 4. Vì sao AI sai / bỏ sót 🔒

1. **Chất lượng prompt / Agent Skill (v2)**
   - Agent Skill v2 đã có luật cấm `catch {}` rỗng nói chung nhưng chưa nêu đích danh anti-pattern nối đuôi `.catch(() => {})` sau `expect.poll(...)` khi chờ phản ứng tùy chọn, và `page-object.template.ts` chưa có sẵn mẫu `gotoWithToken()` gắn cờ khóa `sessionStorage`. Vì thiếu hai ràng buộc cụ thể này nên AI đã sinh ra lỗi #1 và #2 *(đã được bổ sung vào Agent Skill v2.1)*.

2. **Giới hạn của model AI**
   - Khi sinh Page Object ở Bước 2 trước khi viết kịch bản Bước 3, AI có xu hướng tạo dư các phương thức dự phòng (`gotoUnauthenticated`, `firstDeleteButton`) rồi không quay lại dọn dẹp sau khi chốt spec (lỗi #4).
   - Ở ca `FR14-EP-TC23`, AI chỉ kiểm tra bảng `categories` có còn dòng `#1` hay không mà chưa chủ động gọi chéo sang bảng `products` (`GET /api/products`) để chứng minh hệ quả thực tế là 2 sản phẩm bị mồ côi danh mục (lỗi #3).

3. **Đặc điểm riêng của tính năng `FR-14` trên SUT**
   - Web Admin (`http://localhost:5174`) là ứng dụng React đơn trang không tách URL route cho từng tab mà chuyển màn hình bằng state `activeTab`, đồng thời lưu phiên đăng nhập trực tiếp trong `localStorage.adminToken` và tự gọi lại `fetchData()` (`GET /api/categories`) bất đồng bộ sau mỗi thao tác `POST`/`DELETE`. Đặc điểm đồng bộ mạng hai pha và cơ chế phiên qua `localStorage` này dễ phát sinh lỗi ngầm nếu script chỉ dựa vào `addInitScript` đơn giản hoặc thăm dò timeout không tường minh.
