# HW04 – Web Frontend Automation Testing on EShop

**Sinh viên:** Huỳnh Đức Thịnh — **MSSV:** `23120199` (Thành viên 3)  
**Repository GitHub Public:** https://github.com/HuynhDucThinh/Software-Testing-HW04  
**GitHub Issues (11 Bug Reports):** https://github.com/HuynhDucThinh/Software-Testing-HW04/issues  
**SUT:** EShop (`https://github.com/ttbhanh/eshop-sut`, thư mục chạy song song tại `../eshop-sut`)

---

## 1. Phạm vi 3 Tính năng Web (Thành viên 3 — kế thừa từ HW02, bỏ Pool D Mobile)

| Pool | Mã | Tên tính năng | Cổng giao diện | Trạng thái |
|---|---|---|---|---|
| **Pool A** | **FR-03** | Quên mật khẩu & Đặt lại mật khẩu (2 bước) | Web `:5173/forgot-password` | Hoàn tất (`32 TC × 3 trình duyệt` · 3 Bug Reports `#1–#3`) |
| **Pool B** | **FR-08** | Thanh toán (Checkout) | Web `:5173/checkout` | Hoàn tất (`17 TC × 3 trình duyệt` · 4 Bug Reports `#8–#11`) |
| **Pool C** | **FR-14** | Quản lý Danh mục (Category CRUD – Web Admin) | Admin `:5174` | Hoàn tất (`18 TC × 3 trình duyệt` · 4 Bug Reports `#4–#7`) |

---

## 2. Test Summary Report

<!-- SUMMARY:BEGIN -->
_Bảng sinh tự động bởi `python tools/summary.py` từ dữ liệu `reports/*/results.json` và `git log`._

| Chỉ số | Giá trị |
|---|---|
| Số lượng tính năng (Features) | 3 (`FR-03`, `FR-08`, `FR-14`) |
| Số Test Cases tự động hóa (Data-Driven) | 67 (`FR-03`: 32, `FR-08`: 17, `FR-14`: 18) |
| Số lượt chạy trình duyệt chính thức (Browser Runs) | 9 / 9 |
| Tổng lượt thực thi (Executed / Passed / Failed / Blocked) | 201 / 102 / 99 / 0 |
| Phân rã lượt Failed | 93 do lỗi SUT (đã lập Bug Report) · 6 chờ làm rõ đặc tả (câu hỏi mở, không lập bug) |
| Số lượng Bug đã báo cáo (Markdown & GitHub Issues) | 11 ([bugs/README.md](./bugs/README.md)) |
| Số commit chạm file test script (`tests/*.spec.ts`) | 14 (yêu cầu ≥ 8) |
| Demo Video (Task 2 — ≥ 5 phút, Unlisted) | https://www.youtube.com/watch?v=oZPd4vldC_A (`11:22`) |
| Agent Skill Demo Video (Task 3 — Unlisted) | https://youtu.be/G7bRfTQBaK8 (`05:10`) |

| Feature | Browser | Executed | Passed | Failed (SUT / câu hỏi mở) | Blocked | Report · `Run by` |
|---|---|---:|---:|---:|---:|---|
| `FR03` | `chromium` | 32 | 21 | 11 (10 / 1) | 0 | `reports/FR03_chromium_20261214T010441/` · `23120199 · 2026-12-14T01:04:41+07:00` |
| `FR03` | `firefox` | 32 | 21 | 11 (10 / 1) | 0 | `reports/FR03_firefox_20261214T010518/` · `23120199 · 2026-12-14T01:05:18+07:00` |
| `FR03` | `webkit` | 32 | 21 | 11 (10 / 1) | 0 | `reports/FR03_webkit_20261214T010722/` · `23120199 · 2026-12-14T01:07:22+07:00` |
| `FR08` | `chromium` | 17 | 4 | 13 (13 / 0) | 0 | `reports/FR08_chromium_20261214T010807/` · `23120199 · 2026-12-14T01:08:07+07:00` |
| `FR08` | `firefox` | 17 | 4 | 13 (13 / 0) | 0 | `reports/FR08_firefox_20261214T010836/` · `23120199 · 2026-12-14T01:08:36+07:00` |
| `FR08` | `webkit` | 17 | 4 | 13 (13 / 0) | 0 | `reports/FR08_webkit_20261214T011001/` · `23120199 · 2026-12-14T01:10:01+07:00` |
| `FR14` | `chromium` | 18 | 9 | 9 (8 / 1) | 0 | `reports/FR14_chromium_20261214T011035/` · `23120199 · 2026-12-14T01:10:35+07:00` |
| `FR14` | `firefox` | 18 | 9 | 9 (8 / 1) | 0 | `reports/FR14_firefox_20261214T011105/` · `23120199 · 2026-12-14T01:11:05+07:00` |
| `FR14` | `webkit` | 18 | 9 | 9 (8 / 1) | 0 | `reports/FR14_webkit_20261214T011230/` · `23120199 · 2026-12-14T01:12:30+07:00` |
<!-- SUMMARY:END -->

---

## 3. Liên kết Video Demo (Task 2 & Task 3)

- **Task 2 — Demo Video (`11:22`, Unlisted, tiếng Việt, đa trình duyệt & phân tích sửa script AI):** https://www.youtube.com/watch?v=oZPd4vldC_A
- **Task 3 — Agent Skill E2E Demo Video (`05:10`, Unlisted, `hw04_playwright_ddt` v2.1):** https://youtu.be/G7bRfTQBaK8
- *(Chi tiết nội dung từng video xem tại [VideoLinks.md](./VideoLinks.md))*

---

## 4. Bảng tự đánh giá (Self-Assessment Table — Mục §15)

| No. | Criteria | Grade | Self-Assessed Grade |
|:---:|---|:---:|:---:|
| 1 | Task 1 - Feature A (`FR-03`) | 25 | 25 |
| 1 | Task 1 - Feature B (`FR-08`) | 25 | 25 |
| 1 | Task 1 - Feature C (`FR-14`) | 25 | 25 |
| 2 | Task 2 — Demo video | 15 | 15 |
| 3 | Agent Skills | 10 | 10 |
| | **Total** | **100** | **100** |

---

## 5. Cấu trúc Thư mục Chính

- `23120199_HW04_Report.md`: Báo cáo chính toàn diện (kiến trúc Harness, quy trình 7 bước, kết quả 9 lượt chạy, Human Review / Gap Analysis 3 tính năng, tổng hợp 11 Bug Reports & 93 TC không tự động hóa).
- `AI_Critique.md`: Phản biện quá trình cộng tác với AI (200–300 từ theo §10).
- `AI_Audit_Report.md`: Phụ lục kiểm toán AI bắt buộc (§9).
- `Bug_Report.md` & `bugs/`: Báo cáo lỗi hợp nhất, 11 tệp chi tiết `BUG-01.md`..`BUG-11.md` và ảnh bằng chứng Playwright (`bugs/evidence/`).
- `data/`: Dữ liệu kiểm thử Data-Driven tách rời (`FR03.json`, `FR08.json`, `FR14.json`) có khóa toàn vẹn SHA-1.
- `tests/`: Cấu hình `playwright.config.ts` (`Run by: 23120199 · <ISO>`), quản lý SUT `support/sut.ts` (SQLite tạm `DB_PATH=backend/.hw04_run.sqlite`), `fixtures/ddt.ts`, `pages/` và 3 kịch bản `FR03.spec.ts`, `FR08.spec.ts`, `FR14.spec.ts`.
- `features/`: Hồ sơ từng bước của 3 tính năng (`selection.md`, `assertions.md`, `RUN.md`, `review_sv.md`, `results.md`, `bug_groups.md`, `not_automated.md`).
- `reports/`: 9 thư mục Playwright HTML Report chính thức (`3 features × 3 browsers`).
- `.agent/skills/hw04_playwright_ddt/`: Gói Agent Skill tái sử dụng (`SKILL.md` v2.1, `scripts/`, `assets/`).
- `appendix/`: Bản đóng băng đầu ra AI ban đầu (`ai-outputs/`), baseline 138 TC HW02 (`hw02_baseline_tcs.json`) và `commit_log.txt`.

---

## 6. Hướng dẫn Cài đặt & Chạy lại Kịch bản Kiểm thử

Yêu cầu thư mục SUT `eshop-sut` nằm song song tại `../eshop-sut` (đã cài `npm install` trong `backend`, `frontend-web`, `frontend-admin`). Harness sẽ tự động khởi chạy Backend trên CSDL tạm `.hw04_run.sqlite` cùng hai cổng Vite `:5173`, `:5174`:

```powershell
# 1. Cài đặt dependencies và 3 trình duyệt Playwright
npm install
npx playwright install chromium firefox webkit

# 2. Kiểm tra kiểu tĩnh TypeScript & toàn vẹn SHA-1 của 3 tệp dữ liệu JSON
npm run typecheck
python .agent/skills/hw04_playwright_ddt/scripts/check_data.py --require-approved data/FR03.json
python .agent/skills/hw04_playwright_ddt/scripts/check_data.py --require-approved data/FR08.json
python .agent/skills/hw04_playwright_ddt/scripts/check_data.py --require-approved data/FR14.json

# 3. Thực thi 9 lượt chạy đa trình duyệt (3 tính năng × 3 trình duyệt)
npm run test:fr03:chromium
npm run test:fr03:firefox
npm run test:fr03:webkit

npm run test:fr08:chromium
npm run test:fr08:firefox
npm run test:fr08:webkit

npm run test:fr14:chromium
npm run test:fr14:firefox
npm run test:fr14:webkit

# 4. Cập nhật bảng Test Summary từ reports/*/results.json và git log
python tools/summary.py
```
