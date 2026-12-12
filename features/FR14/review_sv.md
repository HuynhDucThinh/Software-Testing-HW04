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

_(Sinh viên tự viết bằng lời của mình sau khi đọc spec và report.)_

## 4. Vì sao AI sai / bỏ sót 🔒

_(Sinh viên tự phân tích theo 3 nhóm: chất lượng prompt/skill, giới hạn model, đặc điểm feature.)_
