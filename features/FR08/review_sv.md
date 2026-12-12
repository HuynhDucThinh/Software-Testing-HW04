# Review script AI — `FR-08` (Bước 5/7)

- **Đối tượng review:** `tests/FR08.spec.ts` + `tests/pages/shop-checkout.page.ts` bản AI gốc (`1a90ea3`, đóng băng tại `appendix/ai-outputs/FR08/step3/` và `step2/`).
- **Căn cứ:** kết quả Lượt thử 1 (`features/FR08/RUN.md`: Chromium `5 Pass / 10 Fail`, WebKit `5 Pass / 10 Fail`, Firefox `4 Pass / 11 Fail` — lệch kết quả ở `FR08-EP-TC20`) và đối chiếu mã nguồn.

## 1. Ghi nhận nguồn phát hiện (trung thực)

Danh sách 4 điểm dưới đây do **AI rà soát mã nguồn theo yêu cầu của sinh viên** từ dấu hiệu lệch đa trình duyệt ở Lượt thử 1; sinh viên kiểm tra đối chiếu và chỉ đạo thực hiện sửa.

## 2. Danh sách lỗi và cách sửa

| # | Lỗi | Nguồn | Vị trí | Cách sửa |
|---|---|---|---|---|
| 1 | Race condition gây **Pass giả (False Pass)** trên Chromium & WebKit ở `FR08-EP-TC20`: gọi ngay `cartTableRows.count()` (không auto-wait) sau `navbarCartLink.click()` trước khi React kịp render trang `/cart` | AI rà soát, SV xác nhận | `tests/FR08.spec.ts` (`repeat_checkout_second_time`, `nominal_ui_checkout`, `boundary_single_item_cart_cleared`) | Thêm `await shop.cartHeading.or(shop.cartEmptyHeading).waitFor({ state: 'visible' })` ngay sau `navbarCartLink.click()` ở cả 3 nhánh quay về `/cart` |
| 2 | Đặt `expect.soft(...)` bên trong khối `step(...)` làm mờ ranh giới giữa lỗi hạ tầng (`Blocked`) và lỗi kiểm định oracle (`Fail`) | AI rà soát, SV xác nhận | `tests/FR08.spec.ts` (`ui_error_above_submit`, `checkout_after_logout_no_auth`) | Đưa `expect.soft(...)` ra ngoài `step(...)` và dùng `navbarLogoutButton.waitFor({ state: 'detached' })` bên trong `step()` |
| 3 | Dead code (`CartRowSnapshot`, `readCartRows()`) trong `ShopCheckoutPage` không được gọi ở bất kỳ test case nào | AI rà soát, SV xác nhận | `tests/pages/shop-checkout.page.ts` | Gỡ bỏ interface và phương thức thừa để Page Object gọn, nhất quán với `AdminCategoryPage` |
| 4 | Định dạng tiêu đề `test.describe` / `test()` gắn thêm `(Data-Driven Suite)` và `[type/technique]`, lệch với quy ước đồng nhất của `FR03.spec.ts` và `FR14.spec.ts` | AI rà soát, SV xác nhận | `tests/FR08.spec.ts` | Đồng bộ về `${DATA.feature} — ${DATA.feature_name}` và `${tc.tc_id} ${tc.title}` |

## 3. Nhận xét tự soi của sinh viên 🔒

_(Sinh viên tự viết bằng lời của mình sau khi đọc spec và report.)_

## 4. Vì sao AI sai / bỏ sót 🔒

_(Sinh viên tự phân tích theo 3 nhóm: chất lượng prompt/skill, giới hạn model, đặc điểm feature.)_
