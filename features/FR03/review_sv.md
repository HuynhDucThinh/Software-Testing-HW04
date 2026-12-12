# Review script AI — `FR-03` (Bước 5/7)

- **Đối tượng review:** `tests/FR03.spec.ts` + `tests/pages/forgot-password.page.ts` bản AI gốc (`a5343f1`, đóng băng tại `appendix/ai-outputs/FR03/step3/` và `step2/`).
- **Căn cứ:** kết quả Lượt thử 1 (`features/FR03/RUN.md`: 3 trình duyệt đều 2 Pass / 13 Fail) và đối chiếu mã nguồn.

## 1. Ghi nhận nguồn phát hiện (trung thực)

Danh sách lỗi dưới đây do **AI rà soát theo yêu cầu của sinh viên** sau Lượt thử 1. Sinh viên đã đọc, xác nhận từng điểm và chỉ đạo sửa (lựa chọn B). Đây là cộng tác Người–AI, **không** phải phát hiện độc lập của sinh viên.

## 2. Danh sách lỗi và cách sửa

| # | Lỗi | Nguồn | Dấu hiệu trong lượt thử | Commit sửa |
|---|---|---|---|---|
| 1 | Locator `otpBanner` lọc theo `'Mã OTP'` khớp 2 phần tử (`strict mode violation`) | AI rà soát, SV xác nhận | 9/15 TC Fail ở đầu Bước 2 trên cả 3 trình duyệt | `5/7a` |
| 2 | `waitForStep2Reaction` thoát ngay khi có response, trước khi `alert()` hiện | AI rà soát, SV xác nhận | Rủi ro đọc `dialogs.last()` rỗng (chưa thấy lỗi thực tế do TC đã gãy sớm) | `5/7b` |
| 3 | Regex kiểm tra URL không neo đầu/cuối | AI rà soát, SV xác nhận | Chưa thể hiện trong lượt thử | `5/7c` |
| 4 | Chờ 5s mặc định trên phần tử tĩnh đã biết vắng mặt | AI rà soát, SV xác nhận | EP-TC29 mất 10.5s, EP-TC30/SR-TC04 mất 5.5s (các TC khác ≈ 0.5s) | `5/7d` |
| 5 | Thiếu annotation quan sát thực tế (OTP, alert, có gọi API reset hay không, URL) trong report | AI rà soát, SV xác nhận | Report chỉ có dòng assertion, khó giải trình | `5/7e` |
| 6 | `expect` cứng trong `step()` — lỗi hết thời gian không phải `TimeoutError` nên không thành Blocked, làm Fail cả test | AI rà soát, SV xác nhận | Chưa thể hiện | `5/7f` |
| 7 | `expect.poll` ở EP-TC30 đọc `validity` một lần trước vòng poll (poll vô tác dụng) | AI rà soát, SV xác nhận | Chưa thể hiện | `5/7f` |
| 8 | EP-TC30: vì `type="text"` nên request vẫn gửi và nhận 404 — kết quả Fail đúng nhưng cần ghi nguyên nhân | AI rà soát, SV xác nhận | `RUN.md` | không sửa mã, chỉ ghi chú |

## 3. Nhận xét tự soi của sinh viên 🔒

_(Sinh viên tự viết bằng lời của mình sau khi đọc spec và report. AI không viết phần này.)_

## 4. Vì sao AI sai / bỏ sót 🔒

_(Sinh viên tự phân tích theo 3 nhóm: chất lượng prompt/skill, giới hạn model, đặc điểm feature. AI không viết phần này.)_
