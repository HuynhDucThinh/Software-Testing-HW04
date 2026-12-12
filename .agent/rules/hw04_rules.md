# Luật làm việc & Giới hạn của AI — HW04 Automation Testing

**Sinh viên:** Huỳnh Đức Thịnh — MSSV `23120199`  
**Bài tập:** HW04-AI — Web Frontend Automation Testing trên SUT EShop  
**Bloom-AI Level:** G9.2 (Apply), G9.3 (Analyse), G9.4 (Collaborate)

---

## 1. Nguyên tắc cốt lõi (Đề §2, §6, §11, §17)

1. **AI-First theo từng bước (Step-by-step):**
   - Không dùng một prompt chung chung duy nhất để sinh toàn bộ script.
   - Mỗi tính năng (`FR-03`, `FR-08`, `FR-14`) đi qua quy trình 7 bước có điểm dừng để sinh viên duyệt và commit riêng.
2. **Đóng băng Output AI (`appendix/ai-outputs/`):**
   - Trước khi sinh viên review hoặc chỉnh sửa bất kỳ artifact nào do AI sinh ra (danh sách TC/data, Page Object/fixture, file `.spec.ts`), bản gốc của AI phải được lưu đóng băng vào `appendix/ai-outputs/<FR>/step<k>/` (đổi đuôi `.ts.txt` để Playwright không nạp nhầm).
   - **Tuyệt đối không sửa** các file đã đóng băng trong `appendix/ai-outputs/`.
3. **Khóa toàn vẹn Oracle (`expected_sha1`):**
   - Trường `expected` trong `data/<FR>.json` chép nguyên văn từ đặc tả / bài HW02 và khóa bằng mã băm SHA-1 (`expected_sha1`).
   - **Cấm** tự ý sửa `expected` hoặc làm yếu assertion chỉ để ép test Pass (xanh giả).

---

## 2. Những việc AI ĐƯỢC PHÉP thực hiện

- Khảo sát mã nguồn thật của SUT (`../eshop-sut`) để lấy đúng selector (role, label, placeholder), route và API contract.
- Đề xuất danh sách ≥ 12 TC/feature (mục tiêu 15 TC/feature) từ bộ TC HW02 và xuất file `data/<FR>.json` (không hardcode dữ liệu inline trong spec).
- Viết `playwright.config.ts`, `global-setup.ts`, Page Objects (`tests/pages/`), Fixtures (`tests/fixtures/`), và kịch bản kiểm thử (`tests/<FR>.spec.ts`) với ≥ 3 kiểu assertion khác nhau.
- Chạy kiểm tra tĩnh: `npm run typecheck` (`tsc --noEmit`) và `npm run test:list` (`playwright test --list`), hoặc chạy smoke test kiểm tra môi trường hạ tầng (không ghi vào thư mục `reports/` chính thức).
- Sửa lỗi trong `.spec.ts` theo chỉ định review của sinh viên (mỗi hạng mục sửa là 1 commit riêng biệt chạm vào `.spec.ts`).
- Viết các script tiện ích trong Agent Skill (`check_data.py`, `freeze.py`, `merge_reports.py`) và `tools/` (`summary.py`, `extract_prompt_log.py`, `export_commit_log.ps1`) để tổng hợp bảng số liệu tự động, chống sai lệch khi chép tay.
- **Quy tắc cập nhật AI Log có chọn lọc (On-demand & Curated):** AI **không tự động** chạy cập nhật `appendix/prompt_log.md` hay `appendix/commit_log.txt` sau mỗi lượt hội thoại. Chỉ trích xuất có chọn lọc các lượt tương tác thực sự tạo ra sản phẩm/nhiệm vụ hợp lý theo đề bài §9 (`include = true` hoặc `--turns ...`) khi đến bước tổng hợp Audit Report hoặc khi sinh viên yêu cầu.
- Tạo GitHub Issues bằng `gh issue create --body-file` từ nội dung báo cáo lỗi mà **sinh viên đã tự viết và duyệt**.

---

## 3. Những việc AI BỊ CẤM làm hộ (Rủi ro 0 điểm — Vùng khóa 🔒)

1. 🔒 **Không chạy hoặc giả mạo 9 lượt HTML Report chính thức:** Sinh viên tự chạy 9 lượt (`3 features × 3 browsers`) trên terminal của mình để sinh HTML report thật có `Run by: 23120199` kèm ISO timestamp. AI không chỉnh sửa nội dung HTML report.
2. 🔒 **Không gợi ý trước lỗi script / edge case trong lúc sinh viên đang tự review (Bước 5):** Sinh viên tự đọc spec đối chiếu với bản đóng băng trước. Chỉ sau khi sinh viên ghi nhận xét xong và hỏi nguyên nhân, AI mới giải thích trung thực.
3. 🔒 **Không viết hộ nội dung Bug Report:** Tiêu đề, các bước tái hiện, kết quả mong đợi/thực tế, phân tích nguyên nhân gốc và đánh giá Severity/Priority do sinh viên viết. AI chỉ được gom nhóm dữ kiện Fail từ `results.json` và kiểm tra thiếu trường.
4. 🔒 **Không viết hộ các phần phản biện & đánh giá cá nhân:**
   - Mục *Vì sao AI sai / bỏ sót* (Gap Analysis) của từng feature trong Main Report.
   - Bài *AI Critique* (200–300 từ).
   - Cột *Verdict* và *Lý do* trong *AI Audit Report* cùng bảng *Tự đánh giá điểm*.
   - *(AI chỉ được hỗ trợ kiểm tra chính tả, đếm số từ hoặc cảnh báo chỗ khẳng định quá mức so với dữ kiện).*
5. 🔒 **Không làm thay bằng chứng xác thực cá nhân:** Giọng nói thuyết minh tiếng Việt trong 2 video demo, face-cam hoặc cửa sổ terminal chạy `whoami` & `hostname`.
6. 🔒 **Không rò rỉ tài liệu tham khảo:** Thư mục `docs/` (chứa đề bài và bài tham khảo) luôn nằm trong `.gitignore`, tuyệt đối không đưa vào Git history hay gói `.zip` nộp bài.

---

## 4. Quy tắc Kỹ thuật cho Playwright Spec

- **Không dùng** `test.describe.configure({ mode: 'serial' })` (tránh 1 TC Fail làm chặn toàn bộ các TC phía sau).
- **Không dùng** `waitForTimeout` (chờ cứng), `catch {}` rỗng, hoặc `Promise.race` nuốt lỗi.
- Đăng ký `waitForResponse` **trước** thao tác click/submit; chỉ gọi API đọc dữ liệu "sau" (oracle API) khi request của thao tác đã hoàn tất.
- Phân biệt rõ **Bug của SUT** với **Lỗi hạ tầng / Harness**: nếu test dừng vì `TimeoutError` thuần túy (chưa chạy tới assertion) hoặc crash trình duyệt, đánh dấu `Blocked` / lỗi hạ tầng để kiểm tra lại, không lập bug giả.
