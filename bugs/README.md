# Bug Report Index — HW04 Automation Testing (`23120199`)

> Repository Issues: https://github.com/HuynhDucThinh/Software-Testing-HW04/issues  
> Quy ước: Mã lỗi HW04 đánh số liên tiếp `BUG-01..BUG-11` kèm cột đối chiếu trực tiếp sang mã lỗi gốc của báo cáo HW02 (`BUG-001..BUG-013`). Các lỗi hồi quy kế thừa mô tả do chính sinh viên `23120199` đã viết ở HW02; các lỗi phát hiện mới ở HW04 do sinh viên tự viết. **Quy tắc ánh xạ:** mỗi TC Fail có đúng **1 bug chính** = bug của assertion thất bại đầu tiên (khớp `features/*/bug_groups.md`); bug khác mà TC đó cũng ghi nhận qua `expect.soft` được ghi là *đồng phát hiện* và không tính trùng.

| Bug ID (HW04) | Đối chiếu HW02 | Feature | TC Fail (bug chính) | File chi tiết | Trạng thái nội dung | GitHub Issue |
|---|---|---|---|---|---|---|
| `BUG-01` | Hồi quy `BUG-001` | `FR-03` | `FR03-EP-TC01` *(đồng phát hiện: `FR03-EP-TC02`)* | [BUG-01.md](./BUG-01.md) | Kế thừa HW02 (SV viết) | [#1](https://github.com/HuynhDucThinh/Software-Testing-HW04/issues/1) |
| `BUG-02` | Hồi quy `BUG-003` | `FR-03` | `FR03-EP-TC02`, `EP-TC22`, `EP-TC29`, `EP-TC30`, `EP-TC31` | [BUG-02.md](./BUG-02.md) | Kế thừa HW02 (SV viết) | [#2](https://github.com/HuynhDucThinh/Software-Testing-HW04/issues/2) |
| `BUG-03` | **Mới ở HW04 UI** | `FR-03` | `FR03-BV-TC03`, `FR03-BV-TC04`, `FR03-BV-TC05`, `FR03-BV-TC06` *(đồng phát hiện: `FR03-EP-TC02`)* | [BUG-03.md](./BUG-03.md) | SV tự viết | [#3](https://github.com/HuynhDucThinh/Software-Testing-HW04/issues/3) |
| `BUG-04` | Hồi quy `BUG-009` | `FR-14` | `FR14-EP-TC28` | [BUG-04.md](./BUG-04.md) | Kế thừa HW02 (SV viết) | [#4](https://github.com/HuynhDucThinh/Software-Testing-HW04/issues/4) |
| `BUG-05` | Hồi quy `BUG-010` | `FR-14` | `FR14-EP-TC31`, `EP-TC13`, `EP-TC17`, `SR-TC01` | [BUG-05.md](./BUG-05.md) | Kế thừa HW02 (SV viết) | [#5](https://github.com/HuynhDucThinh/Software-Testing-HW04/issues/5) |
| `BUG-06` | Hồi quy `BUG-011` | `FR-14` | `FR14-EP-TC23` | [BUG-06.md](./BUG-06.md) | Kế thừa HW02 (SV viết) | [#6](https://github.com/HuynhDucThinh/Software-Testing-HW04/issues/6) |
| `BUG-07` | Hồi quy `BUG-013` | `FR-14` | `FR14-EP-TC30`, `FR14-OB-TC01` | [BUG-07.md](./BUG-07.md) | Kế thừa HW02 (SV viết) | [#7](https://github.com/HuynhDucThinh/Software-Testing-HW04/issues/7) |
| `BUG-08` | Hồi quy `BUG-004` | `FR-08` | `FR08-EP-TC24`, `EP-TC14`, `EP-TC15`, `EP-TC16`, `EP-TC17`, `SR-TC01` | [BUG-08.md](./BUG-08.md) | Kế thừa HW02 (SV viết) | [#8](https://github.com/HuynhDucThinh/Software-Testing-HW04/issues/8) |
| `BUG-09` | Hồi quy `BUG-005` | `FR-08` | `FR08-EP-TC20`, `FR08-BV-TC01` *(đồng phát hiện: `FR08-EP-TC22`)* | [BUG-09.md](./BUG-09.md) | Kế thừa HW02 (SV viết) | [#9](https://github.com/HuynhDucThinh/Software-Testing-HW04/issues/9) |
| `BUG-10` | Hồi quy `BUG-006` | `FR-08` | `FR08-EP-TC06` | [BUG-10.md](./BUG-10.md) | Kế thừa HW02 (SV viết) | [#10](https://github.com/HuynhDucThinh/Software-Testing-HW04/issues/10) |
| `BUG-11` | Hồi quy `BUG-008` | `FR-08` | `FR08-EP-TC21`, `EP-TC22`, `EP-TC30`, `EP-TC31` | [BUG-11.md](./BUG-11.md) | Kế thừa HW02 (SV viết) | [#11](https://github.com/HuynhDucThinh/Software-Testing-HW04/issues/11) |

> **Lưu ý về các ca Fail thuộc Câu hỏi mở đặc tả (không lập Bug Report):**
> - `FR03-SR-TC04` (Email viết IN HOA ở Bước 1 trả `404`): **Câu hỏi mở `Q6`** — đặc tả `FR-03` không quy định email phân biệt chữ hoa/thường.
> - `FR14-BV-TC05` (Tên danh mục dài `256` ký tự): **Câu hỏi mở `Q1/Q8`** — đặc tả `FR-14` không quy định trực tiếp cận trên độ dài tên danh mục (`255` ký tự là giả định tham chiếu từ `FR-15`).

## Ảnh chụp màn hình trang GitHub Issues (11 Issues đang Open)

![Trang GitHub Issues — 11 Bug Reports của HW04](./issues_page.jpg)
