# AI Critique — HW04 Automation Testing (`23120199`)

- **Sinh viên:** Huỳnh Đức Thịnh — **MSSV:** `23120199`
- **Bài tập:** `HW04-AI` — Web Frontend Automation Testing
- **Quy định độ dài (§10):** 1 đoạn văn **200–300 từ**, trả lời đủ 3 câu hỏi: *(1) AI đã sai, thiên lệch hoặc thiếu sót ở đâu? (2) Vì sao AI không tự phát hiện được vấn đề đó? (3) Nguyên tắc cộng tác với AI rút ra được từ bài tập này là gì?*

---

## Nội dung Phản biện (200–300 từ)

Trong quá trình sử dụng AI để sinh kịch bản kiểm thử tự động Playwright cho hệ thống EShop, đầu ra ban đầu của AI bộc lộ nhiều sai sót kỹ thuật đáng chú ý. Ở tính năng quên mật khẩu FR-03, AI lọc phần tử thông báo OTP bằng chuỗi con quá chung làm trùng hai phần tử trên DOM và khiến 9 trên 15 ca kiểm thử gãy ngay lượt chạy đầu, đồng thời thoát hàm chờ sớm trước khi hộp thoại cảnh báo kịp xuất hiện. Nghiêm trọng hơn, ở tính năng thanh toán FR-08, AI gọi hàm đếm dòng giỏ hàng ngay sau thao tác chuyển trang SPA mà không chờ trang đích hiển thị xong, tạo ra kết quả Pass giả trên Chromium và WebKit, che lấp lỗi không xóa giỏ hàng sau thanh toán. AI không tự phát hiện được các lỗi này vì mô hình chỉ suy luận tĩnh từ mã nguồn JSX rời rạc thay vì chạy trên trình duyệt thật, nên nhầm lẫn giữa phép kiểm có cơ chế tự chờ với hàm truy vấn tức thời và bỏ qua độ trễ bất đồng bộ giữa các trình duyệt. Nguyên tắc cốt lõi rút ra khi cộng tác với AI là tuyệt đối không nhận nguyên trạng mã từ một câu lệnh chung, mà phải dẫn dắt từng bước, khóa cố định kết quả mong đợi, kiểm chứng chéo trên cả ba trình duyệt và đúc kết mọi lỗi phát hiện qua rà soát thủ công vào Agent Skill.