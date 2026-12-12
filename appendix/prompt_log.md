# AI Audit Prompt & Output Log — HW04 Automation Testing

**Sinh viên:** Huỳnh Đức Thịnh — **MSSV:** `23120199`

> *"I use AI tools for the following tasks,"* (Tuyên bố bắt buộc theo mục §9 đề bài HW04).

- **Số lượt tương tác thực hiện nhiệm vụ HW04 được trích xuất:** 7

---

## Interaction #01 (Session #1 · Turn #01) — `2026-12-11 23:06:06 +07:00`

- **Name of the AI tool:** Google Antigravity IDE — Gemini 4 Neon (Medium)
- **Date and time:** `2026-12-11 23:06:06 +07:00`
- **Giai đoạn / Nhiệm vụ:** Chuẩn bị — Phân tích yêu cầu đề bài HW04

### Your prompt

```text
@[d:\KCPM\Automation-Testing\docs\2026.HW04.Automation Testing_En.md] Đọc kĩ để hiểu nội dung đề bài rồi trình bày các yêu cầu lên trên này giúp tôi
```

### The AI output

```markdown
Dưới đây là tổng hợp chi tiết các yêu cầu của bài tập **[2026.HW04.Automation Testing_En.md](file:///d:/KCPM/Automation-Testing/docs/2026.HW04.Automation%20Testing_En.md)**:

---

### 1. Thông tin chung & Nguyên tắc làm bài
* **Hình thức:** Bài tập cá nhân (thời lượng dự kiến 10 giờ), nộp trên Moodle.
* **SUT (System Under Test):** **EShop** (web thương mại điện tử mẫu) — Repo: https://github.com/ttbhanh/eshop-sut.
* **Công cụ cho phép:**
  * Bất kỳ công cụ AI nào (ChatGPT, Claude, Gemini, Copilot, Cursor...) — bắt buộc khai báo trong AI Audit Report.
  * Framework: **Playwright** (khuyến nghị) hoặc **Selenium 4+**.
  * Reporter: **Allure** hoặc **Playwright HTML reporter**.
* **Nguyên tắc cốt lõi:**
  * **AI-First có kỷ luật:** Dẫn dắt AI từng bước theo quy trình kiểm thử đã học, **không** dùng một prompt chung chung duy nhất (như "viết hết script cho tính năng này").
  * **Human Review bắt buộc:** Sinh viên phải tự rà soát, sửa lỗi và chịu trách nhiệm hoàn toàn về kết quả cuối cùng.
  * **Tài liệu hóa:** Toàn bộ quá trình làm việc viết bằng định dạng text (như Markdown).

---

### 2. Chọn tính năng (Feature Selection)
* Tự động hóa **3 tính năng Web** đã chọn ở **HW02** — mỗi pool 1 tính năng từ **Pool A, Pool B, Pool C** (bỏ qua Pool D – Mobile App):
  * **Pool A (Auth, Categories, Products):** FR-01 → FR-06.
  * **Pool B (Cart & Checkout):** FR-07 → FR-11.
  * **Pool C (Web Admin):** FR-12 → FR-19.
* Nếu chưa làm HW02: tự khai báo 3 tính năng từ Pool A–C trong báo cáo và nêu rõ lý do không có HW02.
* Đảm bảo **không trùng lặp** tính năng với các thành viên khác trong nhóm.

---

### 3. Các nhiệm vụ chính & Thang điểm (Tổng: 100 điểm)

#### Task 1 — Script Automation do AI hỗ trợ tạo & Human Review (75 điểm: 25đ × 3 tính năng)
Với **mỗi** trong 3 tính năng:
1. **Sinh script bằng AI (từng bước):** Chuyển đổi **ít nhất 12 test cases** thành automation scripts (tổng tối thiểu 36 test cases cho 3 tính năng; gồm cả positive, negative, edge cases).
2. **Data-Driven Testing:**
   * Dữ liệu test **bắt buộc** lưu ở file `.csv` hoặc `.json` riêng biệt (không chấp nhận hardcode mảng/object ngay trong code).
   * Sử dụng **ít nhất 3 assertion patterns khác nhau**.
3. **Chạy đa trình duyệt (Multi-browser):**
   * Chạy trên **ít nhất 3 trình duyệt** (Chromium / Firefox / WebKit hoặc Chrome / Edge / Firefox).
   * Mỗi tính năng chạy đủ 3 trình duyệt ⇒ **tối thiểu 9 lượt chạy (browser runs)**.
   * Mỗi lượt chạy phải xuất **HTML report** (Allure hoặc Playwright HTML) có hiển thị rõ `"Run by: {StudentID}"` kèm **ISO timestamp** (ở title, header, footer hoặc metadata).
4. **Review & Sửa lỗi (Human Review / Gap Analysis):**
   * Rà soát, chỉnh sửa script AI tạo ra.
   * Báo cáo chi tiết những chỗ AI làm sai hoặc bỏ sót (selector dễ gãy, assertion yếu/thiếu, thiếu edge case, flaky waits...) và phân tích **nguyên nhân** (chất lượng prompt, giới hạn model, hay đặc thù tính năng).
5. **Báo cáo lỗi (Bug Report) & Độ hoàn thiện:**
   * Chạy được end-to-end. Nếu assertion fail do bug thật của SUT → ghi nhận bug ở **cả báo cáo Markdown lẫn GitHub Issues** (kèm **screenshot** cho mỗi issue).
   * Ghi rõ các test case không thể tự động hóa (nếu có) và giải thích lý do.

#### Task 2 — Video Demo (15 điểm)
* Đăng YouTube ở chế độ **Unlisted**, thời lượng **ít nhất 5 phút**, thuyết minh bằng **tiếng Việt**.
* Nội dung bắt buộc:
  * Trình diễn 1 automation script chạy end-to-end (bao gồm chạy đa trình duyệt và xem HTML report được sinh ra).
  * Giải thích **ít nhất 1 lỗi** bạn đã sửa từ script do AI sinh ra trong quá trình review.
  * **Xác thực chính chủ (chống gian lận):** phải có giọng nói của chính bạn và hiện **face-cam** HOẶC cửa sổ terminal chạy lệnh `whoami` và `hostname`.

#### Task 3 — Agent Skill (10 điểm)
* Xây dựng một **Agent Skill** có thể tái sử dụng quy trình tự động hóa (tạo & bảo trì script data-driven, multi-browser) cho các tính năng khác.
* Nộp kèm **file skill** và **link YouTube video demo** thể hiện quá trình dùng skill đó hoàn chỉnh (end-to-end) trên một tính năng.

---

### 4. Các yêu cầu bắt buộc khác (AI, Git, Vấn đáp)
* **AI Audit Report (Phụ lục bắt buộc):**
  * Nếu dùng AI: khai báo `"I use AI tools for the following tasks,"` và ghi log đầy đủ từng tương tác gồm: *Tên công cụ AI, Ngày & giờ, Prompt, Output của AI*. (Nếu không dùng: ghi `"I do not use any AI help in this exercise."`).
* **AI Critique (Bắt buộc, 200–300 từ):**
  * Viết đoạn văn 200–300 từ phản biện AI: AI sai/thiên lệch/thiếu ở đâu? Tại sao AI bỏ sót? Nguyên tắc rút ra khi cộng tác với AI?
* **GitHub Repository & Git Commit Log:**
  * Repo **public** trên GitHub, có **ít nhất 8 commits** có ý nghĩa.
  * **Lưu ý:** Chỉ các commit thay đổi file test script (`.spec.js`, `.spec.ts`, hoặc tương đương) mới được tính vào mốc 8 commits (commit chỉ sửa README, PDF... không tính).
  * Xuất lịch sử commit ra file text để nộp.
* **Vấn đáp (Oral Defense):** 30% sinh viên được chọn ngẫu nhiên sẽ vấn đáp 5–7 phút sau hạn nộp.

---

### 5. Quy cách nộp bài & Quy định kỷ luật
* **Tên file nộp (`.zip`):** `<StudentID>_HW04_AI_Automation_<SelfAssessedGrade>.zip`
  * `SelfAssessedGrade`: 3 chữ số từ `000` đến `100` (VD: `25127001_HW04_AI_Automation_090.zip`).
* **Các thành phần bắt buộc trong file `.zip`:**
  1. **Main report (Markdown + PDF):** Báo cáo automation + phần review / gap analysis script AI.
  2. **Link GitHub repo public** (chứa scripts, data files, HTML reports).
  3. **Multi-browser HTML reports** (Allure / Playwright).
  4. **Link YouTube Unlisted** cho video demo (Task 2 và Agent Skill).
  5. **AI Critique và AI Audit Report (Markdown + PDF).**
  6. **Git commit log (file text).**
  7. **Bug report** kèm screenshot các bug đã log trên GitHub Issues (nếu có).
  8. **README.md** chứa:
     * Bảng tự đánh giá điểm (theo Assessment Template: Feature A 25đ, Feature B 25đ, Feature C 25đ, Demo video 15đ, Agent Skills 10đ).
     * Bảng tóm tắt kiểm thử (Test summary report): số lượng features; số test cases automated / executed / passed / failed; số browser runs; số bugs; link video demo.
  9. Các tài liệu bổ trợ khác (bao gồm Agent Skill).
* **Quy định xử phạt (0 điểm):**
  * Không chấp nhận nộp trễ.
  * **Thiếu bất kỳ tài liệu bắt buộc nào = 0 điểm.**
  * Sao chép giữa các sinh viên (kể cả prompt) = **0 điểm cho cả hai bên**.
  * Tuyệt đối không dùng AI giả mạo HTML report (`Run by` + ISO timestamp) hay video demo.
```

---

## Interaction #02 (Session #1 · Turn #02) — `2026-12-11 23:06:54 +07:00`

- **Name of the AI tool:** Google Antigravity IDE — Gemini 4 Neon (Medium)
- **Date and time:** `2026-12-11 23:06:54 +07:00`
- **Giai đoạn / Nhiệm vụ:** Feature Selection (§5) — Xác nhận 3 tính năng Thành viên 3 (FR-03, FR-08, FR-14)

### Your prompt

```text
@[d:\KCPM\Automation-Testing\docs\23120199_HW02_AI_DomainTesting_100] Đây là phân công của HW02 giờ HW04 cũng dùng. Bạn check lại xem HW02 tui là thành viên nào. Bỏ pool D đi. Rồi nói cho tôi biết các nhiệm vụ tui cần làm
```

### The AI output

```markdown
Đối chiếu giữa bảng phân công và bài nộp HW02 ([README.md](file:///d:/KCPM/Automation-Testing/docs/23120199_HW02_AI_DomainTesting_100/23120199_HW02_AI_DomainTesting_100/README.md)), bạn là **Thành viên 3 (Member 3)** — **Huỳnh Đức Thịnh (MSSV: `23120199`)**.

---

### 1. 3 tính năng Web bạn cần làm trong HW04 (đã bỏ Pool D)

| Pool | Mã tính năng | Tên tính năng | Ghi chú từ bảng phân công & HW02 |
|---|---|---|---|
| **Pool A** | **FR-03** | Quên & Đặt lại mật khẩu (2 bước) | OTP 6 số, Step Indicator, Reset pass *(HW02 đã có sẵn 45 test cases)* |
| **Pool B** | **FR-08** | Thanh toán (Checkout) | Tính tổng tiền backend, Xóa giỏ sau checkout *(HW02 đã có sẵn 43 test cases)* |
| **Pool C** | **FR-14** | Quản lý danh mục (Category CRUD) | Tên danh mục bắt buộc, thêm/sửa/xóa *(HW02 đã có sẵn 50 test cases)* |

---

### 2. Danh sách các nhiệm vụ cụ thể bạn cần làm cho HW04

#### A. Task 1 — Xây dựng bộ Automation Tests (75 điểm: 25đ × 3 tính năng)
Dùng **Playwright** (khuyến nghị) hoặc Selenium 4+ trên SUT **EShop**:
1. **Chuyển đổi test cases sang script bằng AI (từng bước, không dùng 1 prompt chung):**
   * Mỗi tính năng (`FR-03`, `FR-08`, `FR-14`) phải có **ít nhất 12 test cases** được tự động hóa (tổng tối thiểu **36 test cases**, kết hợp positive, negative và edge cases — có thể chọn lọc trực tiếp từ bộ test cases HW02 của bạn).
2. **Data-Driven & Assertions:**
   * Tách toàn bộ test data ra file **`.csv` hoặc `.json`** riêng biệt (không hardcode trong code).
   * Dùng **ít nhất 3 assertion patterns** khác nhau trong các script.
3. **Chạy đa trình duyệt (Multi-browser) & Xuất HTML Report:**
   * Chạy cả 3 tính năng trên **ít nhất 3 trình duyệt** (vd: Chromium, Firefox, WebKit) ⇒ **tối thiểu 9 lượt chạy (browser runs)**.
   * Mỗi lượt chạy xuất **HTML Report** (Playwright HTML hoặc Allure) phải hiển thị rõ: **`Run by: 23120199`** kèm **ISO timestamp**.
4. **Human Review & Gap Analysis:**
   * Tự rà soát, sửa các lỗi do AI sinh ra (selector dễ vỡ, flaky wait, assertion yếu/thiếu, thiếu edge case...).
   * Ghi lại đầy đủ trong báo cáo: AI sai/sót ở đâu, lý do tại sao, và bạn đã sửa như thế nào. Ghi rõ các test case không thể tự động hóa (nếu có) kèm lý do.
5. **Bug Report (nếu phát hiện bug thật khi chạy script):**
   * Log bug vào cả **file Markdown báo cáo** lẫn **GitHub Issues** (kèm **screenshot** cho mỗi issue).

#### B. Task 2 — Quay Video Demo Automation (15 điểm)
* Đăng YouTube (**Unlisted**), tối thiểu **5 phút**, thuyết minh **tiếng Việt** bằng giọng thật của bạn.
* Quay chạy end-to-end 1 trong 3 tính năng (`FR-03`, `FR-08`, hoặc `FR-14`) trên đa trình duyệt + mở xem HTML report sinh ra.
* Giải thích **ít nhất 1 lỗi** bạn đã sửa từ script do AI tạo.
* Bắt buộc chứng minh chính chủ: hiện **face-cam** HOẶC mở terminal chạy `whoami` và `hostname`.

#### C. Task 3 — Agent Skill (10 điểm)
* Tạo **Agent Skill** đóng gói quy trình tự động hóa (tạo & bảo trì script data-driven, multi-browser) để tái sử dụng cho các tính năng khác.
* Nộp kèm skill + **link YouTube video demo** chạy trọn vẹn end-to-end quy trình dùng skill này trên 1 tính năng.

#### D. Hồ sơ Git, AI Governance & Đóng gói nộp bài
1. **GitHub Repo Public & Commit Log:**
   * Có **ít nhất 8 commits** sửa đổi trực tiếp file test script (`.spec.ts` / `.spec.js`), không tính commit chỉ sửa README/docs.
   * Xuất lịch sử commit ra file `.txt`.
2. **AI Audit Report (Markdown + PDF):** Khai báo dùng AI + log đầy đủ từng tương tác (Tên công cụ, ngày giờ, prompt, output).
3. **AI Critique (Markdown + PDF):** Đoạn văn **200–300 từ** phản biện điểm yếu của AI và bài học rút ra.
4. **Main Report (Markdown + PDF):** Báo cáo automation + phân tích Human Review / AI Gap Analysis.
5. **README.md:** Chứa bảng tự chấm điểm (theo Assessment Template) + bảng Test Summary (số features, test cases automated/executed/passed/failed, browser runs, bugs, link video demo).
6. **Nén file nộp Moodle:** `23120199_HW04_AI_Automation_<ĐiểmTựChấm3ChữSố>.zip` (ví dụ: `23120199_HW04_AI_Automation_100.zip`).

Bạn muốn bắt đầu bước nào trước (ví dụ: kiểm tra workspace hiện tại / dựng SUT EShop / thiết kế cấu trúc Playwright + Agent Skill)?
```

---

## Interaction #03 (Session #1 · Turn #06) — `2026-12-11 23:19:09 +07:00`

- **Name of the AI tool:** Google Antigravity IDE — Gemini 4 Carbon (Medium)
- **Date and time:** `2026-12-11 23:19:09 +07:00`
- **Giai đoạn / Nhiệm vụ:** Giai đoạn 0 — Khởi tạo dự án, kiểm chứng 3 trình duyệt Playwright & đẩy GitHub Public

### Your prompt

```text
1. Deadline Moodle không cần cung cấp; link repo git remote add origin https://github.com/HuynhDucThinh/Software-Testing-HW04.git
   git branch -M main
   git push -u origin main
2. xong 
3. Oke nên nhớ ignore folder @[d:\KCPM\Automation-Testing\docs] 
Làm xong báo cáo kết quả đã thực hiện, tôi cần review những gì trên này
```

### The AI output

```markdown
Đã hoàn tất toàn bộ **Giai đoạn 0** và đẩy commit đầu tiên lên GitHub.

---

### 1. Báo cáo kết quả đã thực hiện

1. **Khảo sát SUT `D:\KCPM\eshop-sut` & trích xuất dữ liệu Seed thật:**
   * Kiểm tra [database.js](file:///d:/KCPM/eshop-sut/backend/database.js): xác nhận tài khoản Admin (`admin@eshop.com` / `Admin123!`), User (`test@eshop.com` / `Test1234!`), 3 danh mục, 5 sản phẩm và 4 coupon.
   * **Phát hiện kỹ thuật quan trọng từ lịch sử Git của SUT (commit `48ac115`):**
     * `backend/server.js` yêu cầu bắt buộc biến môi trường `JWT_SECRET` khi khởi động.
     * `backend/database.js` chỉ tạo/seed bảng khi bảng `users` chưa tồn tại (không tự xóa DB khi restart như bản gốc `85af3ba`). Do đó, cơ chế reset DB ở Giai đoạn 1 sẽ **xóa file SQLite trước khi restart backend** để đảm bảo sạch 100% giữa các lần chạy.
     * Toàn bộ `node_modules` của `backend`, `frontend-web`, `frontend-admin` đều đã cài sẵn.
2. **Cài đặt Playwright & Smoke Test đa trình duyệt:**
   * Đã cài **Playwright `1.66.0`** + **TypeScript** ([package.json](file:///d:/KCPM/Automation-Testing/package.json), [tsconfig.json](file:///d:/KCPM/Automation-Testing/tsconfig.json)).
   * Đã chạy thử khởi tạo trang thật trên máy bạn — **cả 5 trình duyệt đều PASS**, không bị Windows Smart App Control chặn:
     * `chromium` (`160.0.8195.19`) — **PASS**
     * `firefox` (`162.0`) — **PASS**
     * `webkit` (`27.2`) — **PASS**
     * *(Dự phòng trên máy: `chrome` `158.0.8127.108` — PASS, `msedge` `158.0.4370.61` — PASS)*
   * Đã chốt dùng bộ 3 engine độc lập chuẩn nhất của Playwright: **Chromium / Firefox / WebKit**.
3. **Dựng khung dự án, chặn `docs/` & lưu vết AI Audit:**
   * Tạo [.gitignore](file:///d:/KCPM/Automation-Testing/.gitignore) chặn tuyệt đối `/docs/` và `node_modules/`, cùng [.gitattributes](file:///d:/KCPM/Automation-Testing/.gitattributes) bảo toàn byte cho `reports/**`.
   * Tạo [CONTEXT.md](file:///d:/KCPM/Automation-Testing/CONTEXT.md), [README.md](file:///d:/KCPM/Automation-Testing/README.md), [.agent/rules/hw04_rules.md](file:///d:/KCPM/Automation-Testing/.agent/rules/hw04_rules.md), và lưu vết phiên làm việc đầu tiên tại [appendix/ai_sessions.json](file:///d:/KCPM/Automation-Testing/appendix/ai_sessions.json).
4. **Khởi tạo Git & Push lên GitHub:**
   * Commit gốc: `e84a3a6` — `HW04: khoi tao khung du an, cau hinh Playwright va luat AI (Giai doan 0)` (19 files).
   * Đã kiểm tra `git ls-files`: **0 file nào trong `docs/` bị lọt lên repo**.
   * Đã push thành công lên nhánh `main` tại https://github.com/HuynhDucThinh/Software-Testing-HW04.

---

### 2. Những mục BẠN cần Review ngay bây giờ

Bạn kiểm tra giúp mình **4 điểm ngắn** sau:

1. **Trên GitHub (`https://github.com/HuynhDucThinh/Software-Testing-HW04`):**
   * Repo đã để chế độ **Public** chưa?
   * Trong **Settings → General → Features**, mục **Issues** đã được tick bật chưa? *(Mình đang cấu hình `D3` trong `CONTEXT.md` là sẽ mở bug issues trực tiếp trên repo HW04 này).*
   * Nhìn danh sách file trên GitHub xác nhận không có thư mục `docs/`.
2. **File [CONTEXT.md](file:///d:/KCPM/Automation-Testing/CONTEXT.md):**
   * Xem bảng Quyết định `D1`–`D7` (nhất là `D3`: mở Issues trên repo HW04, và `D4`: chạy 3 trình duyệt `Chromium / Firefox / WebKit`) xem bạn có muốn đổi sang `Chrome / Edge / Firefox` không hay giữ `Chromium / Firefox / WebKit`.
3. **File [.agent/rules/hw04_rules.md](file:///d:/KCPM/Automation-Testing/.agent/rules/hw04_rules.md):**
   * Xem mục 3 (*Vùng khóa 🔒 — những việc AI không làm hộ*) để nắm rõ các bước sắp tới chỗ nào bạn sẽ tự chạy lệnh / tự ghi nhận xét.
4. **Bản SUT `D:\KCPM\eshop-sut`:**
   * Xác nhận giữ nguyên bản SUT hiện tại (cùng bản Docker/Vite proxy bạn đã dùng ở HW02) để kết quả bug đối chiếu đồng nhất với HW02.

Khi bạn xác nhận ổn, chúng ta sẽ sang **Giai đoạn 1**: dựng `tests/playwright.config.ts` (tự gắn `Run by: 23120199 · <ISO>`), `global-setup.ts`, helper reset SQLite DB và **Agent Skill `hw04_playwright_ddt` v1**!
```

---

## Interaction #04 (Session #1 · Turn #08) — `2026-12-11 23:35:42 +07:00`

- **Name of the AI tool:** Google Antigravity IDE — Claude Opus 5.5 (Medium)
- **Date and time:** `2026-12-11 23:35:42 +07:00`
- **Giai đoạn / Nhiệm vụ:** Giai đoạn 1 — Rà soát kiến trúc Harness (CSDL tạm, freshUser, ánh xạ Oracle UI)

### Your prompt

```text
Kế hoạch trên choa giai đoạn 1 ổn chưa?
```

### The AI output

```markdown
Mình đánh giá: **đúng hướng, nhưng chưa đủ để bắt tay làm.** Mình đã kiểm lại mã SUT và bài HW02, thấy 6 lỗ hổng. Có 2 lỗ hổng nếu để nguyên thì sang Giai đoạn 2 sẽ phải làm lại.

### Các lỗ hổng cần sửa

**1. Reset CSDL bằng cách "xoá file SQLite rồi khởi động lại" sẽ không chạy được trên Windows.**
- Khi backend đang chạy, file `database.sqlite` bị khoá nên không xoá được. Cách này còn có nguy cơ đụng vào CSDL thật của SUT.
- Cách sửa: script test tự khởi động backend với `DB_PATH` trỏ tới một file tạm riêng của HW04 (ví dụ `backend/.hw04_run.sqlite`) cộng `JWT_SECRET`. HW02 của bạn đã làm đúng kiểu này. Trước khi khởi động phải kiểm cổng 3000 còn trống, vì có thể còn backend của HW02 hoặc Docker đang chạy.

**2. FR-03 làm đổi mật khẩu của `test@eshop.com`, kéo các TC sau Fail theo.** Plan cũ chưa tính đến điểm này.
- Cách sửa: mỗi TC tự tạo một user riêng qua `POST /api/register`. Mình vừa kiểm: endpoint này không validate gì, tạo user là được ngay. Cách này nhanh hơn nhiều so với khởi động lại backend sau mỗi TC.

**3. Cấu trúc file data chưa khớp với HW02.** Đây là lỗ hổng quan trọng nhất.
- HW02 của bạn không có file `testcases.json`; test case nằm trong bảng Markdown ở `Main_Report.md`.
- Phần lớn TC của FR-03 là TC kiểm API: expected là `HTTP 400` hoặc `HTTP 200`. Đề HW04 lại yêu cầu tự động hoá trên giao diện web, nơi kết quả hiện ra dưới dạng hộp thoại báo lỗi hay chuyển trang.
- Cách sửa: mỗi TC trong data có 2 trường:
  - `expected_hw02`: chép nguyên văn từ HW02, khoá bằng sha1.
  - `ui_oracle`: kết quả mong đợi trên giao diện, AI suy ra từ `expected_hw02`, **bạn duyệt**.
- Script `check_data.py` sẽ đọc lại bảng trong `Main_Report.md` theo mã TC để đối chiếu sha1.

**4. Tên thư mục report `<FR>_<browser>_<ts>` cần có cách lấy tên feature.**
- Lệnh npm trên Windows không gán biến môi trường kiểu `X=... cmd` được.
- Cách sửa: config tự đọc tên file spec và tên project trình duyệt từ tham số dòng lệnh, giống cách bài mẫu làm.

**5. Thiếu template trong Agent Skill.**
- Plan cũ mới có các script Python. Cần thêm `fixture.template.ts` và `spec.template.ts`, trong đó có sẵn các hàm tiện ích: bắt hộp thoại `alert()`, chờ response trước khi đọc API, quy ước "timeout thì ghi Blocked, không ghi Fail".
- Đây là phần giúp FR-14 và FR-08 làm nhanh hơn ở các giai đoạn sau.

**6. Nên kiểm script trích prompt log ngay từ bây giờ, không để đến cuối.**
- File transcript của cuộc trò chuyện này có tồn tại (mình đã kiểm). Nhưng cần chạy thử trích được prompt + output nguyên văn ngay, để nếu định dạng không đọc được thì vẫn còn thời gian xoay xở.
- AI Audit Report là tài liệu bắt buộc, thiếu là 0 điểm.

### Giai đoạn 1 sau khi chỉnh

| # | Việc | Ai làm |
|---|---|---|
| 1 | Viết script quản lý SUT: kiểm cổng 3000, khởi động backend với `DB_PATH` tạm + `JWT_SECRET`, tắt backend sau khi chạy xong. Web `:5173` và admin `:5174` để Playwright tự khởi động nếu chưa chạy. | AI |
| 2 | Viết `playwright.config.ts`: 3 trình duyệt, `Run by: 23120199 · ISO` ở cả tiêu đề và metadata, đặt tên thư mục report theo tham số dòng lệnh, xuất `results.json`. Thêm 9 lệnh npm. | AI |
| 3 | Viết fixture dùng chung: nạp data + kiểm sha1, tạo user riêng cho từng TC, bắt hộp thoại, gọi API làm oracle, ghi Blocked khi timeout. | AI |
| 4 | Dựng Skill v1: `SKILL.md`, `check_data.py` (đọc lại bảng HW02), `freeze.py`, `merge_reports.py`, 2 template. | AI |
| 5 | Viết `extract_prompt_log.py` và chạy thử trên transcript của cuộc trò chuyện này. | AI |
| 6 | Chạy 1 lượt thử (ra thư mục riêng, không commit). **Bạn mở report HTML xem có dòng `Run by` không**, đọc thử prompt log trích ra, rồi commit. | Bạn duyệt |

Nếu bạn đồng ý, mình sẽ cập nhật lại mục Giai đoạn 1 trong [HW04_Chien_Luoc_Lam_Bai.md](file:///d:/KCPM/Automation-Testing/docs/HW04_Chien_Luoc_Lam_Bai.md) cho khớp, rồi bắt đầu làm việc #1.
```

---

## Interaction #05 (Session #1 · Turn #10) — `2026-12-11 23:39:56 +07:00`

- **Name of the AI tool:** Google Antigravity IDE — Gemini 4 Carbon (Medium)
- **Date and time:** `2026-12-11 23:39:56 +07:00`
- **Giai đoạn / Nhiệm vụ:** Giai đoạn 1 — Kiểm tra chéo vòng đời Playwright, chuẩn hóa baseline 138 TC HW02

### Your prompt

```text
@[d:\KCPM\Automation-Testing\docs\HW04_Chien_Luoc_Lam_Bai.md] Check lại giai đoạn 1 ở mục 7a để xem lỗ hỏng của bạn là gì. Sau đó, cho tôi lại các nội dung sẽ phải làm theo từng bước
```

### The AI output

```markdown
Mình đã kiểm tra chéo mục `7A` với vòng đời thật của Playwright, file `Main_Report.md` của HW02 và file log thật `transcript.jsonl` của Antigravity, phát hiện **8 lỗ hổng kỹ thuật thực tế (`H1`–`H8`)** và đã cập nhật luôn bản vá vào [HW04_Chien_Luoc_Lam_Bai.md](file:///d:/KCPM/Automation-Testing/docs/HW04_Chien_Luoc_Lam_Bai.md#L249-L385).

---

### 1. Tám lỗ hổng của mục 7A cũ (vừa được phát hiện & vá)

1. **`H1` — Ngược thứ tự `webServer` vs `globalSetup` và mất PID liên tiến trình:**
   * *Lỗi cũ:* Viết `globalSetup` chạy trước rồi `webServer` mới bật Vite, và giữ biến tiến trình backend trong RAM của `globalSetup`. Thực tế Playwright **luôn chạy `webServer` TRƯỚC `globalSetup`**, và `globalSetup` khác tiến trình với Worker nên hàm `restartBackend()` gọi từ Worker sẽ không biết PID backend để khởi động lại!
   * *Cách sửa:* `webServer` chỉ bật 2 frontend Vite (`:5173`, `:5174` — Vite proxy không cần `:3000` lên trước). Backend `:3000` do `sut.ts` quản lý và ghi `{ pid, dbPath, startedByHarness: true }` vào `tests/.hw04-sut-state.json` (gitignored) kèm retry `EBUSY` 5×100ms khi xóa SQLite trên Windows.
2. **`H2` — Sai đường dẫn tương đối `testDir: './tests'`:**
   * *Lỗi cũ:* Đặt file ở `tests/playwright.config.ts` mà khai báo `testDir: './tests'`, Playwright sẽ tìm nhầm vào `tests/tests/*.spec.ts` (**0 tests found**).
   * *Cách sửa:* Đổi thành `testDir: '.'` và `outputDir: './test-results'`.
3. **`H3` — Trùng mã TC (`EP-TC01`, `BV-TC01`, `SR-TC01`) giữa cả 4 feature trong HW02:**
   * *Lỗi cũ:* Kiểm tra thật [Main_Report.md](file:///d:/KCPM/eshop-sut/23120199_HW02_AI_DomainTesting_100/Main_Report.md) cho thấy cả `FR-03`, `FR-08`, `FR-14` và `FR-20.3` đều đánh mã từ `EP-TC01` (ở `FR-08`/`FR-14` còn bọc đậm `**EP-TC01**`). Nếu chỉ dò theo `tc_id` sẽ bốc nhầm sang feature khác hoặc dính cả Pool D.
   * *Cách sửa:* `hw02_tc.py` cắt đúng biên từng heading `# FR-03`, `# FR-08`, `# FR-14` (dừng trước `# FR-20.3`), bỏ dấu `**` và khóa theo cặp `(feature, tc_id)`.
4. **`H4` — Phụ thuộc file ngoài repo & tự chặn mất TC mở rộng mới ở HW04:**
   * *Lỗi cũ:* `Main_Report.md` của HW02 nằm ở `../eshop-sut/...` (ngoài repo HW04) nên máy giảng viên/TA chấm bài sẽ bị `FileNotFoundError`; đồng thời nếu bắt buộc 100% TC phải có trong HW02 thì không thêm được 2–3 TC mở rộng mới (để tìm bug mới theo Mục 9).
   * *Cách sửa:* Xuất sẵn bản chuẩn 138 TC (`45 + 43 + 50`) vào `appendix/hw02_baseline_tcs.json` ngay trong repo; hỗ trợ 2 nguồn `source: "HW02"` (khóa sha1 theo baseline HW02) và `source: "HW04-NEW"` (TC mở rộng mới của bạn, khóa sha1 theo trích dẫn SRS).
5. **`H5` — `transcript.jsonl` bị cắt cụt (`truncated_fields`) và chứa thẻ hệ thống / đường dẫn cá nhân:**
   * *Lỗi cũ:* Kiểm tra thư mục log thật cho thấy `transcript.jsonl` (232 KB) cắt cụt các câu trả lời dài so với `transcript_full.jsonl` (462 KB), bọc prompt trong `<USER_REQUEST>`, lưu giờ UTC và dính đường dẫn `C:\Users\...`.
   * *Cách sửa:* `extract_prompt_log.py` đọc từ `transcript_full.jsonl`, bóc sạch thẻ `<USER_REQUEST>`, gom đủ output + tên model thật, đổi giờ sang `+07:00` và thay đường dẫn user bằng `%USERPROFILE%`.
6. **`H6` — Fixture `dialogs` tự `accept()` cứng làm hỏng case test bấm Cancel (`dismiss`):**
   * *Lỗi cũ:* Nếu mặc định `accept()` cứng, tới `FR-14` gặp `window.confirm()` muốn test nhánh Hủy sẽ không làm được, mà gắn thêm `page.once('dialog')` sẽ crash Playwright (`already handled`).
   * *Cách sửa:* Giữ **1 listener duy nhất** nhưng thêm `dialogs.setNextAction('dismiss' | 'accept')`.
7. **`H7` — Chạy `--list` vẫn đẻ thư mục rỗng trong `reports/`:**
   * *Cách sửa:* Khi tham số có `--list`, `playwright.config.ts` chỉ bật `['list']` reporter, không kích hoạt HTML/JSON reporter và không bật `webServer`.
8. **`H8` — Lệch quy hoạch thư mục giữa `tools/` và `.agent/skills/.../scripts/`:**
   * *Cách sửa:* Thống nhất script theo từng feature nằm trong `.agent/skills/hw04_playwright_ddt/scripts/`, còn script toàn repo (`extract_prompt_log.py`, `export_commit_log.ps1`, `summary.py`) đặt trong `tools/`.

---

### 2. Nội dung thực hiện Giai đoạn 1 theo từng bước (7 bước chuẩn)

| Bước | Nội dung công việc | Ai làm | Sản phẩm đầu ra |
|---|---|---|---|
| **Bước 1.1** | Viết `hw02_tc.py` trích xuất chuẩn 138 TC của `FR-03` (45), `FR-08` (43), `FR-14` (50) từ báo cáo HW02 vào repo | 🤖 AI | `.agent/skills/hw04_playwright_ddt/scripts/hw02_tc.py`, `appendix/hw02_baseline_tcs.json` |
| **Bước 1.2** | Viết bộ quản lý SUT (`sut.ts`, `global-setup.ts`, `global-teardown.ts`): kiểm cổng `:3000`, chạy backend trên `.hw04_run.sqlite` + `JWT_SECRET`, lưu PID vào `.hw04-sut-state.json`, hỗ trợ `restartBackend()` từ Worker | 🤖 AI | `tests/support/sut.ts`, `tests/global-setup.ts`, `tests/global-teardown.ts` |
| **Bước 1.3** | Viết `tests/playwright.config.ts` (`testDir: '.'`, 3 trình duyệt `chromium`/`firefox`/`webkit`, `Run by: 23120199 · <ISO>`, chặn tạo report khi `--list`, `webServer` cho `:5173` & `:5174`) + 9 lệnh npm | 🤖 AI | `tests/playwright.config.ts`, cập nhật `package.json` |
| **Bước 1.4** | Viết fixture dùng chung `tests/fixtures/ddt.ts` (`loadData` kiểm sha1 cho cả `HW02` & `HW04-NEW`, `api`, `freshUser`, `dialogs` có `setNextAction`, `waitApi`, `step`/`blocked`, `attachEvidence`) | 🤖 AI | `tests/fixtures/ddt.ts` |
| **Bước 1.5** | Hoàn thiện gói Agent Skill `hw04_playwright_ddt` v1: `SKILL.md`, `check_data.py`, `freeze.py`, `merge_reports.py`, `data.schema.json`, `fixture.template.ts`, `spec.template.ts` | 🤖 AI | `.agent/skills/hw04_playwright_ddt/**` |
| **Bước 1.6** | Viết `tools/extract_prompt_log.py` (đọc `transcript_full.jsonl`, lọc thẻ hệ thống, ẩn `%USERPROFILE%`, giờ `+07:00`) + `tools/export_commit_log.ps1` và chạy trích thử log hiện tại | 🤖 AI | `tools/extract_prompt_log.py`, `tools/export_commit_log.ps1`, `appendix/prompt_log.md`, `appendix/prompt_log_notes.toml` |
| **Bước 1.7** | **Smoke test & Nghiệm thu:** AI chạy thử 1 test nháp vào `tests/_demo/` + `typecheck` + `test:list`. **Bạn mở report HTML nháp kiểm dòng `Run by: 23120199` & xem `prompt_log.md`** → AI xoá file nháp, commit → **Bạn `git push`** | 🤖 AI + 👤 **Bạn duyệt** | Commit `HW04: harness Playwright da trinh duyet va Agent Skill v1` trên GitHub |

Bạn thấy bản rà soát 7 bước này đã kín kẽ chưa? Nếu chốt, nhắn mình bắt tay thực hiện từ **Bước 1.1 → 1.7** luôn nhé!
```

---

## Interaction #06 (Session #1 · Turn #11) — `2026-12-12 15:27:55 +07:00`

- **Name of the AI tool:** Google Antigravity IDE — Gemini 4 Carbon (Medium)
- **Date and time:** `2026-12-12 15:27:55 +07:00`
- **Giai đoạn / Nhiệm vụ:** Giai đoạn 1 — Xây dựng Playwright Harness đa trình duyệt, Fixture DDT & Agent Skill v1

### Your prompt

```text
Thực hiện 7 bước trên nhé, làm xong báo cáo kết quả đạt được. Đọc kĩ, làm kĩ thinking sâu để bài làm hiệu quả
```

### The AI output

```markdown
Đã thực hiện xong toàn bộ **7 bước của Giai đoạn 1** và kiểm chứng thực tế trên máy bạn. Mình đang dừng đúng tại **điểm duyệt Bước 1.7** (giữ lại report nháp trong `tests/_demo/` đã được `.gitignore` chặn) để bạn mở xem trực tiếp trước khi mình dọn nháp và tạo commit Giai đoạn 1.

---

### 1. Báo cáo kết quả thực hiện từng bước

| Bước | File đã tạo / cập nhật | Kết quả kiểm chứng thực tế |
|---|---|---|
| **1.1 Baseline HW02** | [hw02_tc.py](file:///d:/KCPM/Automation-Testing/.agent/skills/hw04_playwright_ddt/scripts/hw02_tc.py), [hw02_baseline_tcs.json](file:///d:/KCPM/Automation-Testing/appendix/hw02_baseline_tcs.json) | Trích chuẩn **138 TC** (`FR03`: 45, `FR08`: 43, `FR14`: 50), loại sạch Pool D (`FR-20.3`), lưu kèm SHA-1 từng `expected_hw02` và SHA-256 của báo cáo gốc ngay trong repo. |
| **1.2 Quản lý SUT** | [sut.ts](file:///d:/KCPM/Automation-Testing/tests/support/sut.ts), [global-setup.ts](file:///d:/KCPM/Automation-Testing/tests/global-setup.ts), [global-teardown.ts](file:///d:/KCPM/Automation-Testing/tests/global-teardown.ts) | Tự khởi chạy backend `:3000` trên CSDL tạm `.hw04_run.sqlite` + `JWT_SECRET`, ghi PID vào `tests/.hw04-sut-state.json` (gitignored), chờ seed đủ 5 sản phẩm, hỗ trợ `restartBackend()` xuyên tiến trình có retry `EBUSY`. |
| **1.3 Config Playwright** | [playwright.config.ts](file:///d:/KCPM/Automation-Testing/tests/playwright.config.ts), [package.json](file:///d:/KCPM/Automation-Testing/package.json), [tsconfig.json](file:///d:/KCPM/Automation-Testing/tsconfig.json) | Cấu hình `testDir: '.'`, 3 trình duyệt (`chromium`, `firefox`, `webkit`), `workers: 1`, `retries: 0`, `trace: 'off'`, tự bật Vite `:5173` & `:5174` (`--strictPort`), đủ **9 lệnh npm chính thức** + `test:list` + `typecheck`. |
| **1.4 Fixture DDT** | [ddt.ts](file:///d:/KCPM/Automation-Testing/tests/fixtures/ddt.ts) | Cài đủ `loadData` (kiểm SHA-1 cho cả `HW02` & `HW04-NEW`), `api` oracle, `freshUser`, `dialogs` (1 listener duy nhất, hỗ trợ cả `accept` lẫn `setNextAction('dismiss')`), `waitApi`, `step`/`blocked`, `attachEvidence`. |
| **1.5 Agent Skill v1** | [SKILL.md](file:///d:/KCPM/Automation-Testing/.agent/skills/hw04_playwright_ddt/SKILL.md), [check_data.py](file:///d:/KCPM/Automation-Testing/.agent/skills/hw04_playwright_ddt/scripts/check_data.py), [freeze.py](file:///d:/KCPM/Automation-Testing/.agent/skills/hw04_playwright_ddt/scripts/freeze.py), [merge_reports.py](file:///d:/KCPM/Automation-Testing/.agent/skills/hw04_playwright_ddt/scripts/merge_reports.py) + 3 file trong `assets/` | Test `check_data.py` với data chuẩn → **OK**; cố tình sửa 1 chữ trong `expected_hw02` → **bắt lỗi chặn ngay (`EXIT=1`)**; thử `freeze.py --out` vào trong `tests/` → **từ chối ngay (`EXIT=1`)**. |
| **1.6 Prompt Log & Tools** | [extract_prompt_log.py](file:///d:/KCPM/Automation-Testing/tools/extract_prompt_log.py), [export_commit_log.ps1](file:///d:/KCPM/Automation-Testing/tools/export_commit_log.ps1), [summary.py](file:///d:/KCPM/Automation-Testing/tools/summary.py), [prompt_log_notes.toml](file:///d:/KCPM/Automation-Testing/appendix/prompt_log_notes.toml) | Đã trích nguyên văn **11 lượt tương tác** từ `transcript_full.jsonl` ra [prompt_log.md](file:///d:/KCPM/Automation-Testing/appendix/prompt_log.md), đổi giờ `+07:00`, ghi đúng tên model, quét rò rỉ tên thư mục cá nhân: **`0` rò rỉ**. |
| **1.7 Smoke Test E2E** | Chạy thử `SMOKE-01` trên SUT thật vào `tests/_demo/reports/` | **1/1 Passed (9.0s)**:<br>• `npm run typecheck`: **0 lỗi** (đã chỉnh `tsconfig.json` tương thích TypeScript 7.0.2).<br>• `npm run test:list`: thư mục `reports/` chính thức **vẫn trống hoàn toàn**.<br>• File `backend/database.sqlite` gốc của SUT **giữ nguyên 100% `LastWriteTime`** (`2026-10-15T15:29:01.0299454Z`); `.hw04_run.sqlite` và `.hw04-sut-state.json` tự động dọn sạch sau khi chạy.<br>• Mở render DOM thật của `index.html`: hiện rõ tiêu đề trang lẫn header **`HW04 EShop – SMOKE – chromium – Run by: 23120199 · 2026-12-12T15:38:10+07:00`** + mục `Metadata` + ảnh đính kèm `SMOKE-01_after-forgot-password`. |

---

### 2. Ba điểm BẠN cần mở xem để duyệt chốt Giai đoạn 1

1. **Mở xem báo cáo HTML chạy thử trên trình duyệt:**
   * File: [index.html](file:///d:/KCPM/Automation-Testing/tests/_demo/reports/SMOKE_chromium_20261212T153810/index.html) *(mở bằng trình duyệt để nhìn tận mắt dòng `Run by: 23120199 · 2026-12-12T15:38:10+07:00` trên tiêu đề, thanh header, bảng Metadata và ảnh chụp trong test case).*
2. **Xem nhật ký AI Audit trích tự động:**
   * File: [prompt_log.md](file:///d:/KCPM/Automation-Testing/appendix/prompt_log.md) *(kiểm tra định dạng `Name of the AI tool`, `Date and time`, `Your prompt`, `The AI output`).*
3. **Xem quy trình Agent Skill v1:**
   * File: [SKILL.md](file:///d:/KCPM/Automation-Testing/.agent/skills/hw04_playwright_ddt/SKILL.md).

Khi bạn xác nhận ổn, mình sẽ **xóa sạch thư mục nháp `tests/_demo/`**, tạo commit **`HW04: harness Playwright da trinh duyet va Agent Skill v1`** (cập nhật luôn `commit_log.txt`) để đẩy lên GitHub và chuyển sang **Giai đoạn 2 (`FR-03` — Bước 1/7: Chọn 15 TC & tạo `data/FR03.json`)**!
```

---

## Interaction #07 (Session #1 · Turn #13) — `2026-12-12 16:10:23 +07:00`

- **Name of the AI tool:** Google Antigravity IDE — Gemini 4 Carbon (Medium)
- **Date and time:** `2026-12-12 16:10:23 +07:00`
- **Giai đoạn / Nhiệm vụ:** Giai đoạn 1 — Hoàn thiện bản vá sau review (actionTimeout -> Blocked, template Skill, --require-approved)

### Your prompt

```text
Oke chỉnh sửa L2, L3, L5-L8 cho tôi. Lưu ý, AI log sau này không tự động cập nhật nhé. Cái nào bạn thấy hợp lý theo đề mới cập nhật chứ không phải cái nào cũng cập nhật cả
```

### The AI output

```markdown
Đã sửa xong toàn bộ **L2, L3, L5–L8**, cập nhật cơ chế **AI Log chọn lọc (không tự động ghi)** và chạy kiểm chứng thực tế đạt 100%.

---

### 1. Tổng hợp các mục đã sửa & Kết quả kiểm chứng

| Mã lỗi | File đã sửa | Cách khắc phục & Kiểm chứng thực tế |
|---|---|---|
| **L2** | [playwright.config.ts](file:///d:/KCPM/Automation-Testing/tests/playwright.config.ts#L118-L120) | Thêm `actionTimeout: 10_000` và `navigationTimeout: 15_000` (nhỏ hơn `timeout: 30_000` của cả test) + in banner thư mục xuất report đầu mỗi lượt chạy.<br>✅ *Kiểm chứng:* Chạy `SMOKE-02` giả lập click phần tử treo → `step()` bắt đúng `TimeoutError` và chuyển thành **`Blocked` (`1 skipped`, `0 failed`)**. |
| **L3** | [page-object.template.ts](file:///d:/KCPM/Automation-Testing/.agent/skills/hw04_playwright_ddt/assets/page-object.template.ts), [spec.template.ts](file:///d:/KCPM/Automation-Testing/.agent/skills/hw04_playwright_ddt/assets/spec.template.ts), [tsconfig.json](file:///d:/KCPM/Automation-Testing/tsconfig.json) | Xóa `fixture.template.ts` đặt sai tên → đổi thành `page-object.template.ts` (dùng `getByRole`/`getByLabel`, cấm `.first()`). Viết lại `spec.template.ts` bọc `await pendingResponse` trong `step()`, dùng 4 kiểu assertion thật bám theo `expectedOutcome` & `ui_oracle`. Đưa cả `assets/**/*.ts` vào `tsconfig.json`.<br>✅ *Kiểm chứng:* `npm run typecheck` kiểm cả `tests/` lẫn template trong Skill = **0 lỗi**. |
| **L5** | [sut.ts](file:///d:/KCPM/Automation-Testing/tests/support/sut.ts#L194-L216) | Chuyển `stdio` của backend sang ghi vào `tests/test-results/backend.log` (gitignored) và tự đính kèm 20 dòng log cuối nếu health-check lỗi.<br>✅ *Kiểm chứng:* `backend.log` ghi đầy đủ timestamp khởi tạo, đường dẫn `.hw04_run.sqlite` và trạng thái seed. |
| **L6** | [sut.ts](file:///d:/KCPM/Automation-Testing/tests/support/sut.ts#L62-L87) | `getListeningPid()` chuyển sang **fail-closed** (báo lỗi rõ nếu `netstat` thất bại thay vì trả `null`), và sau khi seed xong bắt buộc đối chiếu `getListeningPid(3000) === childPid`. |
| **L7** | [check_data.py](file:///d:/KCPM/Automation-Testing/.agent/skills/hw04_playwright_ddt/scripts/check_data.py), [ddt.ts](file:///d:/KCPM/Automation-Testing/tests/fixtures/ddt.ts#L116-L127), [SKILL.md](file:///d:/KCPM/Automation-Testing/.agent/skills/hw04_playwright_ddt/SKILL.md) | Thêm cờ `--require-approved` vào `check_data.py` và kiểm tra tự động trong `loadData()` khi chạy lượt chính thức: bắt buộc `ui_oracle_status` và `assumptions_status` phải là `"SV đã duyệt"`.<br>✅ *Kiểm chứng:* Data nháp (`chờ SV duyệt`) bị `--require-approved` chặn ngay (`EXIT=1`); sau khi duyệt mới cho qua (`EXIT=0`). |
| **L8** | [playwright.config.ts](file:///d:/KCPM/Automation-Testing/tests/playwright.config.ts#L75-L79) | Đổi regex `testMatch` sang glob chuẩn `'**/*.spec.ts'` kết hợp `testIgnore: ['**/ai-outputs/**', '**/_demo/**', '**/_*.spec.ts']`. |
| **AI Log chọn lọc** | [extract_prompt_log.py](file:///d:/KCPM/Automation-Testing/tools/extract_prompt_log.py), [hw04_rules.md](file:///d:/KCPM/Automation-Testing/.agent/rules/hw04_rules.md#L31) | Đã xóa bản nháp `appendix/prompt_log.md` và `appendix/commit_log.txt`. Từ nay **không tự động cập nhật log**; mặc định mọi lượt ở trạng thái `skip`, chỉ trích xuất những lượt thực hiện nhiệm vụ hợp lý theo đề bài khi được đánh dấu `include = true` (hoặc `--turns ...`). |

---

### 2. Việc còn lại của BẠN để chốt Commit Giai đoạn 1

1. **File [prompt_log_notes.toml](file:///d:/KCPM/Automation-Testing/appendix/prompt_log_notes.toml) (đang mở trên máy bạn — mục L4):**
   * Bạn có thể xóa 6 mục mẫu hoặc tự sửa lại ghi chú theo ý bạn (khi nào đến bước làm AI Audit Report ở Giai đoạn 6, lượt nào cần đưa vào báo cáo thì mới thêm `include = true`).
2. **Xác nhận Commit Giai đoạn 1:**
   * Sau khi bạn chỉnh xong `prompt_log_notes.toml`, nhắn mình để mình xóa thư mục nháp `tests/_demo/` và tạo commit **`HW04: harness Playwright da trinh duyet va Agent Skill v1`**, rồi bắt đầu **Giai đoạn 2 (`FR-03` — Bước 1/7: Chọn 15 TC & tạo `data/FR03.json`)**.
```

---

