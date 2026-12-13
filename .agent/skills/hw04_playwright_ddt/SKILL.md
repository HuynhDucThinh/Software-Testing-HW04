---
name: hw04_playwright_ddt
description: Quy trình 7 bước chuyển đổi Test Cases thành kịch bản kiểm thử tự động Playwright Data-Driven đa trình duyệt (Chromium / Firefox / WebKit) trên SUT EShop, có khóa toàn vẹn SHA-1 oracle, đóng băng output AI trước khi Human Review, và tự động tổng hợp kết quả 3 trình duyệt.
---

# Agent Skill: `hw04_playwright_ddt` (v2.1)

Skill này đóng gói quy trình tự động hóa kiểm thử giao diện Web theo chuẩn **AI-First có kỷ luật & Human-in-the-Loop** (Bloom-AI G9.2, G9.3, G9.4). Mỗi bước dừng lại để sinh viên kiểm tra và tạo commit riêng.

> **Lịch sử phiên bản:**
> - **v1 (`2f78d89`):** Khung 7 bước, 4 script (`hw02_tc.py`, `check_data.py`, `freeze.py`, `merge_reports.py`), khóa SHA-1 oracle, template Page Object & Spec.
> - **v2 (`bd3e688` — sau pilot `FR-03`):** Bổ sung các luật phòng tránh lỗi từ review `FR-03` (`5/7a`–`5/7g`): chống `strict mode violation` bằng tiền tố duy nhất từ `assumptions`, chờ phản ứng UI cuối (`alert`/điều hướng) thay vì thoát khi vừa có `response`, neo URL bằng `routeRegex()`, dùng `STATIC_DOM_TIMEOUT = 1_000` cho phần tử tĩnh đã render, bắt buộc ghi annotation `"Quan sát thực tế"`, cấm `expect()` trong `step()`, và đọc lại DOM bên trong callback của `expect.poll()`.
> - **v2.1 (sau `FR-14` & `FR-08`):** Bổ sung 4 bài học thực chiến từ Web Admin & SPA Checkout:
>   1. **Chờ trang đích SPA render xong trước khi gọi `.count()` / `.isVisible()`:** `.count()` của Playwright không tự chờ (no auto-wait), gọi ngay sau `Link.click()` sẽ đọc DOM cũ/rỗng và gây **Pass giả** (như `FR08-EP-TC20` trên Chromium/WebKit).
>   2. **Cấm `expect.poll(...).catch(() => {})`:** Gắn `.catch(() => {})` sau `expect.poll` để thăm dò điều kiện tùy chọn sẽ nuốt lỗi; bắt buộc dùng helper tường minh `waitUntilCondition()` trả `boolean` (bài học `FR-14` `5/7a`).
>   3. **Cấm `page.goto()` giữa luồng SPA giữ state trong bộ nhớ React:** Với dữ liệu lưu trong `React Context` / `useState` (như `CartContext` của `FR-08`), mọi chuyển trang sau khi tạo state phải đi qua click link/nút SPA (kèm khóa `sessionStorage` khi seed JWT bằng `addInitScript` để không ghi đè lại sau `logout`).
>   4. **Chụp ảnh bằng chứng đúng thời điểm bộc lộ lỗi:** `attachEvidence()` phải chụp tại màn hình thể hiện rõ triệu chứng lỗi (ví dụ: ô tổng tiền đang bị sửa thành `1`₫ trước khi submit, hoặc trang `/cart` vẫn còn sản phẩm sau checkout), không chụp màn hình `"Thanh toán thành công!"` chung chung làm mất dấu vết lỗi.

## 1. Luật bất biến (Guardrails)

1. **Không sửa Oracle để ép test xanh:** Mọi test case từ HW02 (`source: "HW02"`) phải giữ nguyên văn `expected_hw02` và khớp mã băm `expected_sha1` đối chiếu với `appendix/hw02_baseline_tcs.json`. Các test case mở rộng mới (`source: "HW04-NEW"`) phải trích dẫn nguyên văn đặc tả vào `expected_srs` kèm `expected_sha1`.
2. **Đóng băng Output AI trước khi sửa:** Trước khi sinh viên review hoặc sửa file ở Bước 1, 2, 3, bắt buộc chạy `freeze.py` lưu vào `appendix/ai-outputs/<FR>/step<k>/` (`*.ts` đổi thành `*.ts.txt`, cấm đặt trong `tests/`). Không bao giờ sửa file đã đóng băng.
3. **Cấm các anti-pattern gây flaky / che lỗi (tích lũy đến v2.1 từ `FR-03`, `FR-14`, `FR-08`):**
   - Cấm `test.describe.configure({ mode: 'serial' })` (1 ca Fail chặn các ca sau).
   - Cấm `waitForTimeout()` (chờ cứng), `catch {}` rỗng, `Promise.race` nuốt lỗi, và cấm `expect.poll(...).catch(() => {})` (dùng `waitUntilCondition(predicate, timeoutMs)` trả `boolean` khi chờ phản ứng tùy chọn).
   - Bắt buộc đăng ký `waitApi()` (`waitForResponse`) **trước** thao tác click/submit; khi có `alert()`/điều hướng/refresh bảng sau API, phải chờ phản ứng UI cuối cùng hoàn tất thay vì thoát ngay lúc response vừa chạm mạng.
   - Sau mọi thao tác chuyển trang SPA (`Link.click()`, `navigate`), bắt buộc `waitFor({ state: 'visible' })` trên phần tử đặc trưng của trang đích (`heading` hoặc `emptyHeading`) **trước** khi gọi `.count()` / `.isVisible()` để tránh Pass giả do `.count()` không auto-wait.
   - Với luồng SPA lưu trạng thái trong bộ nhớ React (`CartContext`, state đa bước), **cấm gọi `page.goto()` giữa luồng** làm reload trang và mất state; khi seed token qua `page.addInitScript`, bắt buộc gắn cờ khóa trong `sessionStorage` để không tự nạp lại token sau khi người dùng bấm `logout`.
   - Bắt buộc dùng `escapeRegExp()` trước `new RegExp(...)` và dùng `routeRegex()` neo đầu/cuối (`^https?://[^/]+<route>(?:[?#]|$)`) khi kiểm tra URL.
   - Cấm lọc locator bằng chuỗi con mơ hồ gây `strict mode violation` (phải truyền tiền tố/nhãn duy nhất từ `assumptions`).
   - Cấm đặt cả `expect()` lẫn `expect.soft()` bên trong `step()` (`step()` chỉ bọc thao tác UI và `waitFor` để phân tách sạch lỗi hạ tầng `Blocked` với lỗi oracle `Fail`).
   - Mọi `expect.poll(...)` kiểm tra trạng thái DOM (`validity`, số dòng bảng…) phải **đọc lại DOM bên trong callback**, không chụp biến tĩnh trước vòng lặp.
   - Dùng `STATIC_DOM_TIMEOUT = 1_000` cho các assertion kiểm phần tử/thuộc tính tĩnh sau khi trang đã render xong để tránh chờ thừa 5s.
   - Ảnh bằng chứng `attachEvidence()` phải chụp **đúng thời điểm màn hình thể hiện rõ lỗi** (trước khi submit đối với lỗi cho sửa/nhập giá trị sai trên form; tại màn hình giỏ hàng/bảng dữ liệu sau thao tác đối với lỗi không xóa/cập nhật state), không chỉ chụp một màn hình thông báo thành công chung ở cuối luồng.
   - Bắt buộc đính kèm annotation `"Quan sát thực tế"` (dữ kiện quan sát, hộp thoại, trạng thái API, URL cuối) vào mỗi TC để minh bạch hóa HTML Report.
4. **Phân tách lỗi hạ tầng và lỗi SUT:** Chỉ `TimeoutError` hạ tầng mới chuyển sang `Blocked` qua `step()`; lỗi assertion phải báo `Fail` trung thực.
5. **Vùng khóa cá nhân:** AI không chạy 9 lượt HTML report chính thức thay sinh viên, không gợi ý trước lỗi trong lúc sinh viên tự review Bước 5, không viết mô tả Bug Report / AI Critique / Gap Analysis.

---

## 2. Quy trình 7 bước trên mỗi Feature (`FR03`, `FR08`, `FR14`)

### Bước 1/7 — Chọn ≥ 12 Test Cases (mục tiêu 15 TC) & Tạo `data/<FR>.json`
1. Xem danh sách TC gốc từ baseline HW02:
   ```powershell
   python .agent/skills/hw04_playwright_ddt/scripts/hw02_tc.py --feature <FR>
   ```
2. Chọn **15 TC** tầng giao diện Web (gồm đủ Positive, Negative, Boundary, Edge; đại diện các nhóm bug HW02 + TC Pass đối chứng + 2–3 TC mở rộng `HW04-NEW` nếu có).
3. Xuất `data/<FR>.json` (theo `assets/data.schema.json`) và `features/<FR>/selection.md` (nêu rõ lý do chọn & danh sách các TC không tự động hóa trên Web UI).
4. Kiểm tra toàn vẹn & đóng băng:
   ```powershell
   python .agent/skills/hw04_playwright_ddt/scripts/check_data.py data/<FR>.json
   python .agent/skills/hw04_playwright_ddt/scripts/freeze.py --feature <FR> --step 1 data/<FR>.json features/<FR>/selection.md
   ```
5. Commit `HW04[<FR>] 1/7: chon TC va tao data JSON` → **DỪNG để sinh viên duyệt `selection.md` và `ui_oracle` / `assumptions`**.

### Bước 2/7 — Xây dựng Page Object & Feature Helpers
1. Đọc mã nguồn JSX thật của SUT (`../eshop-sut/frontend-web` hoặc `frontend-admin`), lấy đúng selector theo role / label / placeholder (không bịa selector, không chứa dữ liệu test, không để phương thức thừa không dùng).
2. Viết Page Object vào `tests/pages/` dựa trên `assets/page-object.template.ts` và kiểm tra `npm run typecheck`.
3. Đóng băng & commit:
   ```powershell
   python .agent/skills/hw04_playwright_ddt/scripts/freeze.py --feature <FR> --step 2 tests/pages/<file>.ts
   ```
   Commit `HW04[<FR>] 2/7: page object va fixture`.

### Bước 3/7 — Sinh kịch bản `tests/<FR>.spec.ts` & Bảng Assertions *(Commit `.spec.ts`)*
1. Bắt buộc kiểm tra sinh viên đã duyệt `ui_oracle` và `assumptions` ở Bước 1 trước khi sinh spec:
   ```powershell
   python .agent/skills/hw04_playwright_ddt/scripts/check_data.py --require-approved data/<FR>.json
   ```
2. Dựa trên `assets/spec.template.ts`, sinh `tests/<FR>.spec.ts` lặp qua `DATA.testcases` (không có mảng dữ liệu inline), đồng nhất định dạng tên `${DATA.feature} — ${DATA.feature_name}` / `${tc.tc_id} ${tc.title}`, dùng `expect.soft` với **≥ 4 kiểu assertion**:
   - Trạng thái / Điều hướng UI (`toBeVisible`, `toHaveURL`)
   - Nội dung thông báo / Hộp thoại native (`toContainText`, `toHaveText`, `dialogs`)
   - Giá trị / Thuộc tính / Số lượng / Hình học & CSS DOM (`toHaveValue`, `toHaveAttribute`, `toHaveCount`, `boundingBox`, `getComputedStyle`)
   - Oracle trạng thái Backend qua API trước/sau (`toBe`, `toEqual`)
3. Lập bảng đối chiếu `features/<FR>/assertions.md`.
4. Kiểm tra tĩnh (không tạo report rỗng):
   ```powershell
   npm run typecheck
   npm run test:list
   ```
5. Đóng băng bản gốc AI & commit:
   ```powershell
   python .agent/skills/hw04_playwright_ddt/scripts/freeze.py --feature <FR> --step 3 tests/<FR>.spec.ts features/<FR>/assertions.md
   ```
   Commit `HW04[<FR>] 3/7: sinh spec data-driven va bang assertions`.

### Bước 4/7 — Chạy thử lượt đầu trên 3 trình duyệt (SV chạy)
- Sinh viên chạy thử với `HW04_OUT=tests/_demo/trial_<FR>` trên `chromium`, `firefox`, `webkit` để quan sát hành vi thực tế (đặc biệt kiểm tra sự sai khác kết quả giữa 3 trình duyệt để bắt lỗi race condition / Pass giả), ghi tóm tắt vào `features/<FR>/RUN.md`.

### Bước 5/7 — Human Review & Sửa lỗi từng Commit (SV review → mỗi lỗi sửa 1 commit `.spec.ts`)
- Sinh viên đối chiếu `tests/<FR>.spec.ts` với bản đóng băng `appendix/ai-outputs/<FR>/step3/` và kết quả chạy thử, ghi nhận xét nguyên văn vào `features/<FR>/review_sv.md`.
- Mỗi hạng mục chỉnh sửa trong `tests/<FR>.spec.ts` phải tách thành **1 commit riêng biệt** (`HW04[<FR>] 5/7a - sua: ...`, `5/7b`, `5/7c`...) để truy vết rõ trên Git log và tích lũy mốc ≥ 8 commits chạm `.spec.ts`.

### Bước 6/7 — Chạy chính thức trên 3 trình duyệt (SV tự chạy trên máy cá nhân)
Kiểm tra lần cuối dữ liệu đã được duyệt (`python .agent/skills/hw04_playwright_ddt/scripts/check_data.py --require-approved data/<FR>.json`), sau đó chạy:
```powershell
npm run test:<fr>:chromium
npm run test:<fr>:firefox
npm run test:<fr>:webkit
```
Sinh ra 3 thư mục HTML report trong `reports/<FR>_<browser>_<YYYYMMDDTHHMMSS>/` hiển thị `Run by: 23120199 · <ISO>`. *(Lưu ý: các ca `Blocked` do hạ tầng được Playwright đánh dấu `Skipped` kèm annotation `Blocked` để phân biệt với lỗi `Failed` của SUT).*

### Bước 7/7 — Gộp kết quả 3 trình duyệt & Gom nhóm dữ kiện Fail
```powershell
python .agent/skills/hw04_playwright_ddt/scripts/merge_reports.py data/<FR>.json features/<FR> reports/<FR>_chromium_<ts> reports/<FR>_firefox_<ts> reports/<FR>_webkit_<ts>
```
- Xuất `features/<FR>/results.md`, `features/<FR>/bug_groups.md` và cập nhật `features/<FR>/not_automated.md`.
- Sinh viên tự cô lập nguyên nhân gốc, viết `bugs/BUG-xx.md` và tạo GitHub Issues có ảnh chụp màn hình đính kèm.

---

## 3. Checklist Review Bước 5 (Dành cho Sinh viên — v2.1)

- [ ] Không có `mode: 'serial'`, `waitForTimeout()`, `catch {}` rỗng, `Promise.race` hay `expect.poll(...).catch(() => {})` nuốt lỗi (dùng `waitUntilCondition()` trả `boolean`).
- [ ] `waitApi()` luôn được khởi tạo **trước** dòng lệnh `click()` / `submit()`.
- [ ] Sau mọi thao tác chuyển trang SPA (`Link.click()`), luôn `waitFor({ state: 'visible' })` trên phần tử tiêu đề trang đích **trước** khi gọi `.count()` / `.isVisible()`.
- [ ] Luồng SPA có state trong bộ nhớ React (`CartContext`, state nhiều bước) **không gọi `page.goto()` giữa luồng**; `addInitScript` nạp token phải có khóa `sessionStorage`.
- [ ] Không đặt bất kỳ `expect()` hay `expect.soft()` nào bên trong `step()`.
- [ ] Oracle API "sau" chỉ gọi khi request thay đổi dữ liệu đã trả phản hồi và UI đã ổn định.
- [ ] Mọi từ khóa thông báo không nằm trong đặc tả đều đặt ở `assumptions` của `data/<FR>.json`, không gõ cứng trong `.spec.ts`.
- [ ] Mọi biểu thức `new RegExp(...)` dựng từ dữ liệu đều bọc `escapeRegExp()`.
- [ ] Hộp thoại `alert()` báo thành công không bị đếm nhầm thành thông báo lỗi.
- [ ] Ảnh bằng chứng `attachEvidence()` chụp **đúng màn hình thể hiện rõ lỗi** (trước khi submit với lỗi form cho sửa/nhập sai; tại màn hình giỏ/bảng sau thao tác với lỗi không xóa/cập nhật state), không chụp màn hình `"Thành công!"` chung chung.
- [ ] Mỗi TC tạo dữ liệu độc lập (`freshUser` hoặc dọn dẹp / `resetDb` / khôi phục trong `finally`), không làm bẩn TC kế tiếp.

---

## 4. Chế độ Trình diễn E2E Cô lập (`scripts/demo.py`)

Phục vụ trình diễn trực tiếp toàn bộ quy trình của Agent Skill trên một tính năng mà hoàn toàn không chạm vào các thư mục chính thức (`data/`, `reports/`, `appendix/ai-outputs/`):

```powershell
# Chạy E2E 5 bước (tách tập đại diện -> check_data SHA-1 -> freeze SHA-256 -> chạy 3 trình duyệt -> merge_reports)
python .agent/skills/hw04_playwright_ddt/scripts/demo.py --feature FR03 --limit 4

# (Tùy chọn) Mở xem HTML Report vừa sinh trong sandbox _demo/skill_e2e/reports/
npx playwright show-report _demo/skill_e2e/reports/<FR03_chromium_timestamp>

# Dọn sạch thư mục nháp _demo/skill_e2e/ sau khi trình diễn xong
python .agent/skills/hw04_playwright_ddt/scripts/demo.py --clean
```
