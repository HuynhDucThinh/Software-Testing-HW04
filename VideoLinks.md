# Liên kết Video Demo — HW04 Automation Testing (`23120199`)

- **Sinh viên:** Huỳnh Đức Thịnh — **MSSV:** `23120199`
- **Repository GitHub:** https://github.com/HuynhDucThinh/Software-Testing-HW04

---

## 1. Task 2 — Demo Video (15 điểm)

- **Tiêu đề:** `[HW04-AI] Task 2 - Demo Kiểm thử Tự động Playwright Đa trình duyệt EShop - 23120199`
- **Link YouTube (Unlisted — Thời lượng `11:22`, vượt mức tối thiểu ≥ 5 phút):** https://www.youtube.com/watch?v=oZPd4vldC_A
- **Yêu cầu đã kiểm chứng:**
  - Thời lượng `11 phút 22 giây`, chế độ **Unlisted (Không công khai)**, thuyết minh bằng giọng nói tiếng Việt.
  - Xác thực chính chủ trên terminal cá nhân (`whoami`, `hostname`) và đối chiếu lịch sử 13 commits chạm `tests/*.spec.ts`.
  - Thực thi kịch bản kiểm thử E2E trên đa trình duyệt (`chromium`, `firefox`, `webkit`).
  - Mở Playwright HTML Report hiển thị rõ `Run by: 23120199 · <ISO timestamp>` và annotation `"Quan sát thực tế"`.
  - Trình bày lỗi trong script AI đã phát hiện và sửa trong bước Human Review (lỗi race condition `.count()` không auto-wait gây Pass giả trên `FR08-EP-TC20` cùng đối chiếu bản đóng băng gốc `appendix/ai-outputs/`) và trang 11 GitHub Issues.

---

## 2. Task 3 — Agent Skill Demonstration Video (10 điểm)

- **Tiêu đề:** `[HW04-AI] Task 3 - Trình diễn End-to-End Agent Skill hw04_playwright_ddt - 23120199`
- **Link YouTube (Unlisted — Thời lượng `05:10`):** https://youtu.be/G7bRfTQBaK8
- **Gói Agent Skill:** `.agent/skills/hw04_playwright_ddt/` (phiên bản `v2.1`)
- **Nội dung trình diễn E2E:**
  - Giới thiệu kiến trúc gói Agent Skill `hw04_playwright_ddt` và lịch sử tiến hóa `v1 → v2 → v2.1`.
  - Trình diễn end-to-end quy trình Agent Skill trong không gian cô lập qua `demo.py`: chuẩn bị JSON Data-Driven → kiểm tra toàn vẹn mã băm SHA-1 (`check_data.py`) → đóng băng output bất biến SHA-256 (`freeze.py`) → thực thi đa trình duyệt (`chromium`, `firefox`, `webkit`) → tự động gộp kết quả (`merge_reports.py`) và dọn sạch không làm ảnh hưởng dữ liệu/báo cáo chính thức.
