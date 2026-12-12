# Bảng Assertion Patterns — `FR-03` (Quên mật khẩu & Đặt lại mật khẩu)

- **Spec:** `tests/FR03.spec.ts` (đã cập nhật sau rà soát Bước 5 `5/7a`–`5/7g`, commit `19ecc94`; 100% Data-Driven lặp qua `data/FR03.json`, không hardcode mảng dữ liệu inline).
- **Cơ chế Assertion & Đồng bộ (sau Bước 5):**
  - Toàn bộ assertion dùng `expect.soft(...)` để mỗi TC ghi nhận đầy đủ mọi điểm sai lệch trong cùng một lượt chạy.
  - Kiểm tra URL bằng `routeRegex()` neo đầu/cuối (`^https?://[^/]+<route>(?:[?#]|$)`), tránh khớp nhầm chuỗi con (`5/7c`).
  - Các assertion phần tử/thuộc tính tĩnh sau khi trang đã render và kiểm tra `toHaveURL` sau khi phản ứng UI đã ổn định dùng `STATIC_DOM_TIMEOUT = 1_000` (`5/7d`, `5/7g`).
  - Chờ phản ứng cuối cùng ở Bước 2 (`alert()` hoặc điều hướng `/login`) thay vì thoát sớm khi vừa nhận response (`5/7b`), kèm annotation `"Quan sát thực tế"` ghi OTP, trạng thái gọi `POST /api/reset-password`, nội dung `alert()` và URL cuối (`5/7e`).
- **Số kiểu Assertion sử dụng:** **4 kiểu độc lập** (vượt mức tối thiểu ≥ 3 kiểu của đề bài §6).

---

## 1. Bốn kiểu Assertion Patterns trong `tests/FR03.spec.ts`

| # | Kiểu Assertion Pattern | Playwright Matchers | Mục đích kiểm chứng |
|---|---|---|---|
| **1** | **Trạng thái & Điều hướng UI** | `toBeVisible`, `toHaveURL` | Kiểm tra hiển thị tiêu đề form, chuyển giao diện Bước 1 → Bước 2, điều hướng về `/login` khi thành công hoặc giữ nguyên `/forgot-password` khi bị từ chối. |
| **2** | **Nội dung văn bản & Hộp thoại Native** | `toContainText`, `toMatch` | Kiểm tra banner OTP chứa tiền tố chuẩn, mã OTP khớp `/^\d{6}$/`, nội dung hộp thoại `window.alert()` khớp thông báo thành công / lỗi từ khối `assumptions`. |
| **3** | **Thuộc tính, Giá trị & Số lượng DOM** | `toHaveAttribute`, `toHaveValue`, `toHaveCount`, HTML5 `validity` | Kiểm tra `type="email"` ở Bước 1, `type="password"` ở Bước 2, đếm sự tồn tại của Step Indicator / nút *Quay lại đăng nhập* / ô *Xác nhận mật khẩu*, và trạng thái HTML5 `valueMissing`/`valid`. |
| **4** | **Oracle trạng thái Backend qua API** | `toBe`, `not.toBeNull`, `toBeGreaterThanOrEqual` | Đối chiếu trực tiếp trạng thái tài khoản trong CSDL SQLite sau thao tác UI bằng `POST /api/login` (`OC-OK`: mật khẩu mới `200`, mật khẩu cũ `401`; `OC-NO`: mật khẩu cũ vẫn `200`) và mã HTTP của `POST /api/forgot-password`, `POST /api/reset-password`. |

---

## 2. Phân bổ 4 kiểu Assertion trên 15 Test Cases

| TC ID | Pattern 1 (UI State / URL) | Pattern 2 (Text / Dialog / Regex) | Pattern 3 (DOM Attr / Count / HTML5) | Pattern 4 (API State Oracle) |
|---|---|---|---|---|
| `FR03-EP-TC01` | `toBeVisible`, `toHaveURL` | `toContainText`, `toMatch(/^\d{6}$/)` | — | HTTP `200`, `apiOtp` 6 số |
| `FR03-EP-TC02` | `toBeVisible`, `toHaveURL(/login)` | `toMatch` (OTP 6 số + alert thành công) | `toHaveCount(1)` (Confirm Password) | `resetRes`, `login(new)=200`, `login(old)=401` |
| `FR03-EP-TC04` | `toBeVisible`, `toHaveURL` | `validationMessage.length > 0` | `toHaveCount(0)` (banner), `validity.valueMissing` | `forgotCalls === 0` |
| `FR03-EP-TC05` | `toBeVisible`, `toHaveURL` | `toMatch(ERROR_DIALOG_RE)` | `toHaveCount(0)` (banner) | HTTP `4xx` |
| `FR03-EP-TC30` | `toBeVisible`, `toHaveURL` | — | `toHaveAttribute('type','email')`, `toHaveValue`, `validity.valid` | `forgotCalls === 0` |
| `FR03-EP-TC29` | `toBeVisible`, `toHaveURL` | Regex `Bước 1/2`, `Bước 2/2`, `Quay lại đăng nhập` | `toHaveCount(1)` (trong `formCard`) | HTTP `200` |
| `FR03-EP-TC31` | `toBeVisible`, `toHaveURL` | — | `toHaveAttribute('type','password')`, `toHaveCount(1)` | HTTP `200` |
| `FR03-EP-TC22` | `toHaveURL(/forgot-password)` | — | `hasConfirm === true` | `login(old)=200` (`OC-NO`) |
| `FR03-EP-TC09` | `toHaveURL(/forgot-password)` | `toMatch(ERROR_DIALOG_RE)` | — | `resetRes` 4xx, `login(old)=200`, `login(new)=401` |
| `FR03-EP-TC10` | `toHaveURL(/forgot-password)` | — | `validity.valid === false`, `valueMissing` | `resetCalls === 0`, `login(old)=200` |
| `FR03-EP-TC16` | `toHaveURL(/forgot-password)` | `toMatch(ERROR_DIALOG_RE)` | — | `login(old)=200`, `login(new)=401` |
| `FR03-BV-TC02` | `toHaveURL(/forgot-password)` | `toMatch(ERROR_DIALOG_RE)` | — | `login(old)=200`, `login(new)=401` |
| `FR03-BV-TC03` | `toHaveURL(/login)` | `toMatch(SUCCESS_DIALOG_RE)` | — | `resetRes`, `login(new)=200`, `login(old)=401` |
| `FR03-BV-TC06` | `toHaveURL(/login)` | `toMatch(SUCCESS_DIALOG_RE)` | — | `resetRes`, `login(new)=200`, `login(old)=401` |
| `FR03-SR-TC04` | `toBeVisible`, `toHaveURL` | — | — | HTTP `200`, `login(new)=200` |
