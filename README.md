# HW04 – Automation Testing on EShop

**Sinh viên:** Huỳnh Đức Thịnh — **MSSV:** `23120199`  
**Repository:** https://github.com/HuynhDucThinh/Software-Testing-HW04  
**SUT:** EShop (`ttbhanh/eshop-sut`, bản chạy tại `../eshop-sut`)

---

## 1. Phạm vi 3 tính năng Web (Thành viên 3 — kế thừa từ HW02, bỏ Pool D)

| Pool | Mã | Tên tính năng | Trạng thái |
|---|---|---|---|
| **Pool A** | **FR-03** | Quên mật khẩu & Đặt lại mật khẩu (2 bước) | Hoàn tất (15 TC × 3 trình duyệt · 3 Bug Reports `#1–#3`) |
| **Pool B** | **FR-08** | Thanh toán (Checkout) | Hoàn tất (15 TC × 3 trình duyệt · 4 Bug Reports `#8–#11`) |
| **Pool C** | **FR-14** | Quản lý Danh mục (Category CRUD – Web Admin) | Hoàn tất (15 TC × 3 trình duyệt · 4 Bug Reports `#4–#7`) |

---

## 2. Test Summary Report

<!-- SUMMARY:BEGIN -->
_Bảng sinh tự động bởi `python tools/summary.py` từ dữ liệu `reports/*/results.json` và `git log`._

| Chỉ số | Giá trị |
|---|---|
| Số lượng tính năng (Features) | 3 (`FR-03`, `FR-08`, `FR-14`) |
| Số Test Cases tự động hóa (Data-Driven) | 45 (`FR-03`: 15, `FR-08`: 15, `FR-14`: 15) |
| Số lượt chạy trình duyệt chính thức (Browser Runs) | 9 / 9 |
| Tổng lượt thực thi (Executed / Passed / Failed / Blocked) | 135 / 48 / 87 / 0 |
| Số lượng Bug đã báo cáo (Markdown & GitHub Issues) | 11 ([bugs/README.md](./bugs/README.md)) |
| Số commit chạm file test script (`tests/*.spec.ts`) | 13 (yêu cầu ≥ 8) |

| Feature | Browser | Executed | Passed | Failed | Blocked | Report · `Run by` |
|---|---|---:|---:|---:|---:|---|
| `FR03` | `chromium` | 15 | 6 | 9 | 0 | `reports/FR03_chromium_20261212T194811/` · `23120199 · 2026-12-12T19:48:11+07:00` |
| `FR03` | `firefox` | 15 | 6 | 9 | 0 | `reports/FR03_firefox_20261212T194843/` · `23120199 · 2026-12-12T19:48:43+07:00` |
| `FR03` | `webkit` | 15 | 6 | 9 | 0 | `reports/FR03_webkit_20261212T195004/` · `23120199 · 2026-12-12T19:50:04+07:00` |
| `FR08` | `chromium` | 15 | 4 | 11 | 0 | `reports/FR08_chromium_20261213T220831/` · `23120199 · 2026-12-13T22:08:31+07:00` |
| `FR08` | `firefox` | 15 | 4 | 11 | 0 | `reports/FR08_firefox_20261213T220905/` · `23120199 · 2026-12-13T22:09:05+07:00` |
| `FR08` | `webkit` | 15 | 4 | 11 | 0 | `reports/FR08_webkit_20261213T221024/` · `23120199 · 2026-12-13T22:10:24+07:00` |
| `FR14` | `chromium` | 15 | 6 | 9 | 0 | `reports/FR14_chromium_20261212T204241/` · `23120199 · 2026-12-12T20:42:41+07:00` |
| `FR14` | `firefox` | 15 | 6 | 9 | 0 | `reports/FR14_firefox_20261212T204322/` · `23120199 · 2026-12-12T20:43:22+07:00` |
| `FR14` | `webkit` | 15 | 6 | 9 | 0 | `reports/FR14_webkit_20261212T204500/` · `23120199 · 2026-12-12T20:45:00+07:00` |
<!-- SUMMARY:END -->

---

## 3. Bảng tự đánh giá (Self-Assessment Table)

| No. | Criteria | Grade | Self-Assessed Grade |
|:---:|---|:---:|:---:|
| 1 | Task 1 - Feature A (`FR-03`) | 25 | _TBD_ |
| 1 | Task 1 - Feature B (`FR-08`) | 25 | _TBD_ |
| 1 | Task 1 - Feature C (`FR-14`) | 25 | _TBD_ |
| 2 | Task 2 — Demo video | 15 | _TBD_ |
| 3 | Agent Skills | 10 | _TBD_ |
| | **Total** | **100** | **_TBD_** |
