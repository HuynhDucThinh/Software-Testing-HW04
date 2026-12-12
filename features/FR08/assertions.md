# Bảng Assertion Patterns — `FR-08` (Thanh toán – Checkout Web User)

- **Spec:** `tests/FR08.spec.ts` (sinh theo chuẩn **Agent Skill v2**; 100% Data-Driven lặp qua `data/FR08.json`, không hardcode mảng dữ liệu inline).
- **Cơ chế Assertion & Điều hướng SPA:**
  - Dùng `expect.soft(...)` xuyên suốt 15 TC, kết hợp `STATIC_DOM_TIMEOUT = 1_000` cho phần tử tĩnh / màn hình đã ổn định và annotation `"Quan sát thực tế"` ghi rõ mã HTTP `POST /api/checkout`, số lượng đơn trước/sau, `total_amount` lưu thực tế trong CSDL, trạng thái giỏ hàng sau thanh toán và hộp thoại `alert()`.
  - Bảo toàn state giỏ hàng `CartContext.jsx` bằng chuỗi thao tác click SPA (`/` → `"Thêm vào giỏ"` → Header `"Giỏ hàng"` → `"Tiến hành thanh toán"`), đồng thời đồng bộ chờ cả `GET /api/users/me` và `GET /api/products` hoàn tất trước khi tương tác.
- **Số kiểu Assertion sử dụng:** **4 kiểu độc lập** (vượt mức tối thiểu ≥ 3 kiểu của đề bài §6).

---

## 1. Bốn kiểu Assertion Patterns trong `tests/FR08.spec.ts`

| # | Kiểu Assertion Pattern | Playwright Matchers | Mục đích kiểm chứng |
|---|---|---|---|
| **1** | **Trạng thái, Bảo vệ Route & Điều hướng UI** | `toBeVisible`, `toHaveURL(routeRegex(...))` | Kiểm tra điều hướng SPA tới `/checkout`, chuyển hướng `/login` khi chưa đăng nhập, màn hình `"Thanh toán thành công!"` và tiêu đề `"Giỏ hàng của bạn đang trống"` sau thanh toán. |
| **2** | **Nội dung văn bản, Định dạng tiền tệ & Hộp thoại** | `toContainText`, `formattedVndRegex`, `dialogs.messages()` | Kiểm tra tên/số lượng/thành tiền từng dòng sản phẩm đặt mua, định dạng phân cách hàng nghìn kèm ký hiệu `₫`, và hộp thoại `alert("Lỗi khi thanh toán: ...")` khi bị từ chối `401`. |
| **3** | **Số lượng, Giá trị, Hình học & CSS DOM** | `toHaveCount`, `toHaveValue`, `boundingBox()`, `getComputedStyle` | Kiểm tra sự tồn tại ô `shipping_address`, kiểm tra không có `<input>` sửa tổng tiền trực tiếp, đếm số dòng bảng `/cart` về `0`, đo vị trí `bottom(lỗi) <= top(nút submit)` và kênh màu RGB nút đặt hàng (`B > R, B > G`). |
| **4** | **Oracle trạng thái Đơn hàng CSDL qua API trước/sau** | `toBe`, `toEqual` (`GET /api/orders/my-orders`) | Đối chiếu trực tiếp số lượng đơn hàng trước/sau, trạng thái `status === 'pending'`, giá trị `total_amount` lưu trong bảng `orders` (phát hiện gian lận giá `1`₫, `-1`₫, đơn rỗng `0`₫, giá cũ `30,000,000`₫ và đơn trùng lần 2), cũng như tính phân lập chéo 2 người dùng. |

---

## 2. Phân bổ 4 kiểu Assertion trên 15 Test Cases

| TC ID | Pattern 1 (UI State / URL) | Pattern 2 (Text / Currency / Dialog) | Pattern 3 (DOM Count / Value / Box / CSS) | Pattern 4 (API `GET /api/orders/my-orders` Oracle) |
|---|---|---|---|---|
| `FR08-EP-TC22` | `toHaveURL(/checkout)`, `successHeading`, `cartEmptyHeading` `toBeVisible` | — | `shippingAddressInput` `toHaveCount(1)`, `cartTableRows` `0` | `POST=200`, `orders +1`, `pending`, `total=58000000` |
| `FR08-EP-TC23` | `toHaveURL(/checkout)`, `checkoutHeading` `toBeVisible` | `toContainText` tên SP, `x 1`, `formattedVndRegex` | `productListItems` `toHaveCount(2)` | — |
| `FR08-EP-TC19` | `successHeading` `toBeVisible`, `pageB` `toHaveURL(/cart)` | `pageB` `toContainText("MacBook Pro M3")` | `shopB.cartTableRows` `toHaveCount(1)` | `ordersA=1 (30000000)`, `ordersB=0` |
| `FR08-EP-TC27` | `toHaveURL(/checkout)`, `couponErrorParagraph` `toBeVisible` | — | `toHaveValue("INVALID999")`, `boundingBox` `errBottom <= btnTop` | `POST /api/apply-coupon` |
| `FR08-EP-TC24` | `toHaveURL(/checkout)` | `summaryTotalSpan` `formattedVndRegex` | `editableTotalInput` `isEditable === false` | — |
| `FR08-EP-TC30` | `toHaveURL(/checkout)` | `formattedVndRegex` (`[.,]` + `₫`) trên toàn form | `editableTotalInput` value check | — |
| `FR08-EP-TC31` | `toHaveURL(/checkout)`, `confirmCheckoutButton` `toBeVisible` | — | `readBackgroundColor` `B > R && B > G` | — |
| `FR08-EP-TC03` | `toHaveURL(/checkout)` | `dialogs` chứa `"Lỗi khi thanh toán:"` | `navbarLogoutButton` `0`, `successHeading` `0` | `POST=401`, `ordersAfter === ordersBefore` |
| `FR08-EP-TC21` | `toHaveURL(/login)` | — | `confirmCheckoutButton` `toHaveCount(0)` | — |
| `FR08-EP-TC06` | `successHeading` `toHaveCount(0)` | — | `productListItems` `0` | `POST 4xx`, `ordersAfter === ordersBefore (0)` |
| `FR08-EP-TC14` | `toHaveURL(/checkout)` | — | `editableTotalInput` `toHaveValue("1")` | `OC-TOTAL`: `total_amount === 30000000` (cấm lưu `1`) |
| `FR08-EP-TC17` | `toHaveURL(/checkout)` | — | `editableTotalInput` `toHaveValue("-1")` | `OC-TOTAL`: `total_amount === 30000000` (cấm lưu `-1`) |
| `FR08-EP-TC20` | `successHeading` `toBeVisible` (lần 1) | — | `cartRowsAfterFirst === 0` | `ordersAfterFirst=1`, `ordersAfterSecond === 1` |
| `FR08-BV-TC01` | `successHeading`, `cartEmptyHeading` `toBeVisible` | — | `productListItems` `1`, `cartTableRows` `0` | `POST=200`, `orders +1`, `pending`, `total=30000000` |
| `FR08-SR-TC01` | `toHaveURL(/checkout)` | — | — | `PUT /api/products/1=200`, `total_amount === 30050000` + `finally` restore |
