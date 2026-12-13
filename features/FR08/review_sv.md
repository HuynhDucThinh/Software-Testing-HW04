# Review script AI — `FR-08` (Bước 5/7)

- **Đối tượng review:** `tests/FR08.spec.ts` + `tests/pages/shop-checkout.page.ts` bản AI gốc (`1a90ea3`, đóng băng tại `appendix/ai-outputs/FR08/step3/` và `step2/`).
- **Căn cứ:** kết quả Lượt thử 1 (`features/FR08/RUN.md`: Chromium `5 Pass / 10 Fail`, WebKit `5 Pass / 10 Fail`, Firefox `4 Pass / 11 Fail` — lệch kết quả ở `FR08-EP-TC20`) và đối chiếu mã nguồn.

## 1. Ghi nhận nguồn phát hiện (trung thực)

Danh sách 5 điểm dưới đây do **AI rà soát mã nguồn và ảnh bằng chứng theo yêu cầu của sinh viên**; sinh viên kiểm tra đối chiếu và chỉ đạo thực hiện sửa qua 2 commit (`5/7a`, `5/7b`).

## 2. Danh sách lỗi và cách sửa

| # | Lỗi | Nguồn | Vị trí | Cách sửa |
|---|---|---|---|---|
| 1 | Race condition gây **Pass giả (False Pass)** trên Chromium & WebKit ở `FR08-EP-TC20`: gọi ngay `cartTableRows.count()` (không auto-wait) sau `navbarCartLink.click()` trước khi React kịp render trang `/cart` | AI rà soát, SV xác nhận | `tests/FR08.spec.ts` (`repeat_checkout_second_time`, `nominal_ui_checkout`, `boundary_single_item_cart_cleared`) | Thêm `await shop.cartHeading.or(shop.cartEmptyHeading).waitFor({ state: 'visible' })` ngay sau `navbarCartLink.click()` ở cả 3 nhánh quay về `/cart` (`5/7a`) |
| 2 | Đặt `expect.soft(...)` bên trong khối `step(...)` làm mờ ranh giới giữa lỗi hạ tầng (`Blocked`) và lỗi kiểm định oracle (`Fail`) | AI rà soát, SV xác nhận | `tests/FR08.spec.ts` (`ui_error_above_submit`, `checkout_after_logout_no_auth`) | Đưa `expect.soft(...)` ra ngoài `step(...)` và dùng `navbarLogoutButton.waitFor({ state: 'detached' })` bên trong `step()` (`5/7a`) |
| 3 | Dead code (`CartRowSnapshot`, `readCartRows()`) trong `ShopCheckoutPage` không được gọi ở bất kỳ test case nào | AI rà soát, SV xác nhận | `tests/pages/shop-checkout.page.ts` | Gỡ bỏ interface và phương thức thừa để Page Object gọn, nhất quán với `AdminCategoryPage` (`5/7a`) |
| 4 | Định dạng tiêu đề `test.describe` / `test()` gắn thêm `(Data-Driven Suite)` và `[type/technique]`, lệch với quy ước đồng nhất của `FR03.spec.ts` và `FR14.spec.ts` | AI rà soát, SV xác nhận | `tests/FR08.spec.ts` | Đồng bộ về `${DATA.feature} — ${DATA.feature_name}` và `${tc.tc_id} ${tc.title}` (`5/7a`) |
| 5 | `attachEvidence()` ở `EP-TC06`, `EP-TC14`, `EP-TC17`, `EP-TC20`, `SR-TC01` chụp ở cuối luồng sau khi UI đã chuyển sang màn hình `"Thanh toán thành công!"`, làm 4 ảnh bằng chứng trùng nhau và không thể hiện trực quan triệu chứng lỗi trên form/giỏ hàng | AI rà soát, SV xác nhận | `tests/FR08.spec.ts` (`empty_cart_checkout`, `tamper_total_amount_ui`, `repeat_checkout_second_time`, `price_changed_before_checkout`) | Chuyển `attachEvidence()` về đúng thời điểm màn hình bộc lộ lỗi: form `/checkout` 0 sản phẩm hoặc đang sửa giá `1`₫/`-1`₫/giá cũ trước khi bấm submit, và trang `/cart` còn nguyên sản phẩm trước lần đặt thứ 2 (`5/7b`) |

## 3. Nhận xét tự soi của sinh viên

- **So sánh trước và sau khi sửa:** Ở bản AI ban đầu (`1a90ea3`), kết quả Lượt thử 1 bị lệch giữa 3 trình duyệt: Chromium và WebKit báo `5 Pass / 10 Fail`, trong khi Firefox báo `4 Pass / 11 Fail` (sai khác tại ca `FR08-EP-TC20`). Sau khi chỉnh sửa qua 2 commit (`5/7a` `a47dc74` và `5/7b` `164db11`), kết quả chạy chính thức đồng nhất tuyệt đối `4 Pass / 11 Fail / 0 Blocked` trên cả Chromium (`16.4s`), Firefox (`59.3s`) và WebKit (`21.9s`).
- **Đánh giá kết quả kiểm thử & giá trị của chạy đa trình duyệt:** Trường hợp `FR08-EP-TC20` cho thấy rõ vì sao không được tin ngay kết quả Pass của AI trên một trình duyệt đơn lẻ. Nếu chỉ chạy trên Chromium, lỗi không xóa giỏ hàng sau thanh toán cho phép đặt lặp đơn thứ 2 (`BUG-09` / `BUG-005`) đã bị che lấp thành **Pass giả** do `.count()` đọc DOM sớm trước khi trang `/cart` kịp render. Ngoài ra, việc dời thời điểm chụp `attachEvidence()` ở `5/7b` giúp từng ảnh bằng chứng trong report và GitHub Issues thể hiện trực diện triệu chứng lỗi (form `0` sản phẩm ở `EP-TC06`, ô tổng tiền bị sửa thành `1`₫ ở `EP-TC14`, trang `/cart` còn nguyên sản phẩm ở `EP-TC20`) thay vì chụp trùng màn hình `"Thanh toán thành công!"` ở cuối luồng.
- **Khả năng đọc hiểu và bảo trì:** Việc tách thao tác điều hướng SPA (`/` → `"Thêm vào giỏ"` → `"Giỏ hàng"` → `"Tiến hành thanh toán"`) vào hàm dùng chung và khôi phục giá sản phẩm `#1` trong khối `finally` của `FR08-SR-TC01` giúp 15 ca chạy độc lập, không làm bẩn dữ liệu giữa các ca kiểm thử.

## 4. Vì sao AI sai / bỏ sót

1. **Chất lượng prompt / Agent Skill (v2)**
   - Agent Skill v2 chưa có quy định bắt buộc phải `waitFor` phần tử đặc trưng của trang đích sau khi click chuyển route SPA trước khi gọi `.count()` (lỗi #1).
   - Bên cạnh đó, `spec.template.ts` ở bản v2 vẫn còn một dòng `expect.soft` nằm trong `step()` và đặt mặc định `attachEvidence()` ở cuối kịch bản sau khi submit, dẫn đến AI lặp lại thói quen này ở `FR-08` (lỗi #2 và #5 — toàn bộ đã được cập nhật lên **Agent Skill v2.1**).

2. **Giới hạn của model AI**
   - AI nắm rõ cú pháp Playwright nhưng dễ nhầm lẫn cơ chế chờ giữa Web-first assertions (`expect(locator).toHaveCount(...)` có auto-wait) với hàm truy vấn tức thời (`await locator.count()` hoàn toàn không auto-wait), gây ra race condition phụ thuộc tốc độ render của từng browser engine (lỗi #1).
   - Khi sinh Page Object và Spec ở hai bước tách rời, AI cũng tạo dư hàm `readCartRows()` không dùng tới và tự gắn thêm hậu tố tiêu đề lệch chuẩn với hai feature trước (lỗi #3, #4).

3. **Đặc điểm riêng của tính năng `FR-08` trên SUT**
   - Giỏ hàng `CartContext.jsx` của EShop lưu hoàn toàn trong bộ nhớ React (`useState([])`), không lưu xuống CSDL hay `localStorage`. Vì vậy kịch bản không thể mở thẳng URL mà phải đi qua chuỗi chuyển trang SPA liên tiếp (`/` → `/cart` → `/checkout` → `/` → `/cart`), làm tăng nguy cơ lệch nhịp render DOM giữa các bước chuyển trang.
   - Mặt khác, khi Backend chấp nhận đơn hàng lỗi (giỏ rỗng `0`₫, sửa giá `1`₫/`-1`₫, giá cũ), `Checkout.jsx` lập tức xóa form để thay bằng màn hình `"Thanh toán thành công!"`, nên nếu chụp ảnh bằng chứng ở cuối luồng như các form báo lỗi thông thường thì toàn bộ dấu vết lỗi trên form đều bị mất (lỗi #5).
