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

- So sánh trước và sau khi sửa: Ở bản AI ban đầu (`a5343f1`), kết quả chạy là `2 Pass / 13 Fail`. Tuy nhiên, có đến 9 test case bị lỗi ở Bước 2 do locator `otpBanner` không xác định được phần tử, nên thực tế chưa kiểm tra được logic đặt lại mật khẩu. Sau khi chỉnh sửa qua 7 commit (`5/7a`–`5/7g`), kết quả đạt `6 Pass / 9 Fail / 0 Blocked` trên cả Chromium, Firefox và WebKit. Thời gian chạy trên Chromium cũng giảm từ `43.1s` xuống còn `18.3s`.
- Đánh giá kết quả kiểm thử: Các kết quả Pass/Fail sau khi sửa phản ánh đúng hơn hoạt động thực tế của hệ thống. Chẳng hạn, `EP-TC09` đã gửi request lên backend để kiểm tra trường hợp nhập sai OTP, thay vì chỉ kiểm tra ở phía client như trước. Bên cạnh đó, 3 test case mật khẩu hợp lệ (`EP-TC02`, `BV-TC03`, `BV-TC06`) đều phát hiện được lỗi regex ở frontend khiến mật khẩu đúng theo đặc tả vẫn bị từ chối.
- Khả năng đọc hiểu và bảo trì: Việc thêm annotation `"Quan sát thực tế"` giúp dễ theo dõi kết quả trên HTML Report, đặc biệt là nội dung OTP, `alert()` và trạng thái gọi API. Tuy nhiên, file `FR03.spec.ts` hiện có khá nhiều nhánh `switch (tc.inputs.flow)`, nên cần chú ý tổ chức lại code để tránh phức tạp khi triển khai các chức năng tương tự như `FR-14` và `FR-08`.

## 4. Vì sao AI sai / bỏ sót 🔒

1. **Chất lượng prompt / Agent Skill (v1)**
   - Prompt và template Skill v1 chưa mô tả đủ rõ một số yêu cầu khi viết test, chẳng hạn như phải neo regex URL bằng `^...$`, sử dụng timeout ngắn (`STATIC_DOM_TIMEOUT`) cho các phần tử tĩnh đã render xong và bắt buộc ghi annotation để thể hiện những gì quan sát được khi chạy test. Vì thiếu các ràng buộc này nên AI đã mắc các lỗi #3, #4, #5, #6.

2. **Giới hạn của model AI**
   - AI chủ yếu dựa vào việc đọc code trong `ForgotPassword.jsx` để suy luận cách viết test, nhưng chưa kiểm chứng trực tiếp trên trình duyệt. Vì vậy, AI không phát hiện `hasText: 'Mã OTP'` có thể trùng với nội dung của thẻ `<label>Mã OTP (4 số)</label>` (lỗi #1).
   - Ngoài ra, AI chưa xử lý đúng thứ tự giữa việc chờ response và thời điểm `alert()` xuất hiện (lỗi #2). Một trường hợp khác là biến `validity` được đọc bên ngoài vòng `expect.poll`, khiến việc kiểm tra không cập nhật theo trạng thái thực tế (lỗi #7).

3. **Đặc điểm riêng của tính năng FR-03 trên SUT**
   - Bản thân chức năng quên mật khẩu cũng có một số đặc điểm dễ gây nhầm lẫn khi viết test. Cụ thể, thẻ `<label>` trong `ForgotPassword.jsx` không có `htmlFor` để liên kết với input, thông báo được hiển thị bằng `window.alert()` thay vì một phần tử trên DOM, và ô email sử dụng `type="text"` nên vẫn cho phép gửi request với email không hợp lệ và nhận response `404` (lỗi #8).
   - Bên cạnh đó, regex kiểm tra mật khẩu ở frontend đang không đúng với đặc tả, khiến một số mật khẩu hợp lệ bị chặn trước khi request được gửi lên backend. Những đặc điểm này tạo ra nhiều tình huống xử lý khác nhau, nếu chỉ đọc source code mà không chạy thử thực tế thì rất dễ bỏ sót.
