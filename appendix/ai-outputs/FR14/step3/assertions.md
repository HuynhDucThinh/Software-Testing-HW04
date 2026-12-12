# Bảng Assertion Patterns — `FR-14` (Quản lý Danh mục – Web Admin)

- **Spec:** `tests/FR14.spec.ts` (sinh theo chuẩn **Agent Skill v2**; 100% Data-Driven lặp qua `data/FR14.json`, không hardcode mảng dữ liệu inline).
- **Cơ chế Assertion & Đồng bộ:**
  - Dùng `expect.soft(...)` trên toàn bộ 15 TC, kèm `STATIC_DOM_TIMEOUT = 1_000` cho phần tử tĩnh đã render và annotation `"Quan sát thực tế"` ghi rõ trạng thái HTTP, số dòng bảng UI, số bản ghi CSDL và hộp thoại.
  - Mọi thao tác `POST` / `DELETE` trên giao diện đều đồng bộ chờ thêm lượt `GET /api/categories` của `fetchData()` hoàn tất trước khi đọc bảng UI và đối chiếu API.
- **Số kiểu Assertion sử dụng:** **4 kiểu độc lập** (vượt mức tối thiểu ≥ 3 kiểu của đề bài §6).

---

## 1. Bốn kiểu Assertion Patterns trong `tests/FR14.spec.ts`

| # | Kiểu Assertion Pattern | Playwright Matchers | Mục đích kiểm chứng |
|---|---|---|---|
| **1** | **Trạng thái, Quyền truy cập & Điều hướng UI** | `toBeVisible`, `toHaveURL` | Kiểm tra URL cổng Admin (`http://localhost:5174`), hiển thị tiêu đề `Quản lý Danh mục`, màn hình chặn `Admin Login` (RBAC), và thông báo Empty State. |
| **2** | **Nội dung văn bản, Chống XSS & Hộp thoại** | `toContainText`, `toBe`, `dialogs` | Kiểm tra tên danh mục mới (kể cả Unicode/Emoji, chuỗi biên 255 ký tự, chuỗi XSS dạng văn bản thuần) hiển thị chính xác trên dòng bảng và không bật `alert('1')`. |
| **3** | **Cấu trúc, Giá trị, Số lượng & CSS DOM** | `toHaveCount`, `toHaveValue`, `getComputedStyle`, `validity` | Đếm số dòng `tbody tr` trước/sau Thêm/Xóa, kiểm tra thẻ `<label>` có dấu `*`, kiểm tra không có thẻ `<img>` XSS lọt vào bảng, kiểm tra icon Empty State (`svg, img`) và kênh màu RGB của nút Thêm (xanh) / Xóa (đỏ). |
| **4** | **Oracle trạng thái CSDL qua API trước/sau** | `toEqual`, `toBeDefined`, `toBeGreaterThanOrEqual` | Đối chiếu trực tiếp `GET /api/categories` trước và sau thao tác UI (bảo toàn bất biến `afterCats.body === beforeCats.body` khi dữ liệu không hợp lệ / xóa danh mục đang có sản phẩm, hoặc khớp bản ghi mới / mảng rỗng `[]`). |

---

## 2. Phân bổ 4 kiểu Assertion trên 15 Test Cases

| TC ID | Pattern 1 (UI State / URL) | Pattern 2 (Text / XSS / Dialog) | Pattern 3 (DOM Count / Value / CSS) | Pattern 4 (API `GET /api/categories` Oracle) |
|---|---|---|---|---|
| `FR14-EP-TC29` | `toBeVisible`, `toHaveURL` | `toContainText(newName)` | `toHaveValue`, `toHaveCount(4 -> 3)` | `POST=200`, `DELETE=200`, `toEqual(beforeCats)` |
| `FR14-EP-TC33` | `toBeVisible`, `toHaveURL` | — | `toHaveCount(3)`, RGB `B>R,G` & `R>G,B` | — |
| `FR14-EP-TC18` | `toBeVisible`, `toHaveURL` | `dialogs.length === 0`, text exact match | `toHaveValue`, `table img count === 0` | `POST=200` |
| `FR14-SR-TC02` | `toBeVisible`, `toHaveURL` | Unicode/Emoji exact text match | `toHaveValue`, `toHaveCount(4)` | `created.name === newName` |
| `FR14-EP-TC30` | `toBeVisible`, `toHaveURL` | — | `requiredAsteriskLabel` `toHaveCount(1)` | — |
| `FR14-EP-TC31` | `toBeVisible`, `toHaveURL` | Error dialog / inline message check | `toHaveValue('')`, `toHaveCount(3)`, `validity` | `POST >= 400`, `toEqual(beforeCats)` |
| `FR14-EP-TC13` | `toBeVisible`, `toHaveURL` | Error dialog / inline message check | `toHaveValue`, `toHaveCount(3)`, `validity` | `POST >= 400`, `toEqual(beforeCats)` |
| `FR14-EP-TC17` | `toBeVisible`, `toHaveURL` | Error dialog / inline message check | `toHaveValue`, `toHaveCount(3)` | `POST >= 400`, `toEqual(beforeCats)` |
| `FR14-EP-TC23` | `toBeVisible`, `toHaveURL` | — | `rowById(1)` `toHaveCount(1)` | `DELETE >= 400`, `toEqual(beforeCats)` |
| `FR14-EP-TC28` | `loginHeading` `toBeVisible` | — | `sectionHeading` `toHaveCount(0)` | `userJwt` login check |
| `FR14-BV-TC01` | `toBeVisible`, `toHaveURL` | `'A'` exact row match | `toHaveValue('A')`, `toHaveCount(4)` | `created.name === 'A'` |
| `FR14-BV-TC04` | `toBeVisible`, `toHaveURL` | 255-char exact row match | `toHaveValue`, `toHaveCount(4)` | `created.name.length === 255` |
| `FR14-BV-TC05` | `toBeVisible`, `toHaveURL` | Error dialog / inline message check | `toHaveValue`, `toHaveCount(3)` | `POST >= 400`, `toEqual(beforeCats)` |
| `FR14-OB-TC01` | `emptyStateMessage` `toBeVisible` | `EMPTY_STATE_RE` | `tableRows` `0`, `svg/img` `toHaveCount(1)` | `toEqual([])` |
| `FR14-SR-TC01` | `toBeVisible`, `toHaveURL` | Error dialog / inline message check | `toHaveValue`, `toHaveCount(3)` | `POST >= 400`, `toEqual(beforeCats)` |
