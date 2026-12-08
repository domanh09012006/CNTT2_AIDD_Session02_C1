# Nhật ký giao việc: màn hình việc theo trạng thái

Mỗi lượt gửi yêu cầu cho agent (phần A, B, C) ghi một dòng; cột Lượt đánh số 1, 2, 3... theo thứ tự gửi. Phần D tự làm: ghi một dòng, cột Lượt ghi `-`, cột Chế độ ghi `Không dùng agent`.

| Lượt | Phần | Commit trước khi giao | Chế độ | Tệp agent đổi | Kết quả npm test | Quyết định | Lý do và bằng chứng |
|---|---|---|---|---|---|---|---|
| 1 | A | `bf3ce5c` | Hỏi trước (Manual) | `src/filters.js` | tests 14, pass 7, fail 7 | Giữ | Diff chỉ sửa `src/filters.js` (+8/-1), cài đặt `filterByStatus`; 3/3 test Phần A và 4 test cũ qua (7 fail thuộc B, C, D chưa làm); thử `node -e` với `' Done '` ra `['T3']` và không truyền `status` ra đủ 6 việc (mảng mới). |
| 2 | B | `ca36efc` | Hỏi trước (Manual) | `src/report.js` | tests 14, pass 9, fail 5 | Giữ | Diff chỉ sửa `src/report.js` (+46/-1), cài đặt `countOverdueByAssignee` dùng giờ máy (`todayLocal`), kiểm tra `now` và `due` `YYYY-MM-DD`, chuẩn hóa `assignee`; 2/2 test Phần B cùng A và test cũ qua (5 fail thuộc C, D chưa làm). |
| 3 | C | `27a1603` | Hỏi trước (Manual) | `src/tasks.js` | tests 14, pass 12, fail 2 | Giữ | Diff chỉ sửa `src/tasks.js` (+14/-1), giữ nguyên `tasks` và `markDone`, cài đặt `renameTask` kiểm tra đủ 3 lỗi; 3/3 test Phần C cùng A, B và test cũ qua (2 fail thuộc D chưa làm). |
| - | D | `4610546` | Không dùng agent | `src/tabs.js` | tests 14, pass 12, fail 2 | Giữ | Tự viết `renderTabs` trong `src/tabs.js` (+16/-2); tại commit `6f20f64` chạy `npm test` ra 12 pass, 2 fail (2 test Phần D lỗi `TypeError: renderTabs is not a function`). |

## Yêu cầu đã gửi

Chép nguyên văn từng yêu cầu đã gửi cho agent, mỗi lượt một mục `### Lượt n`.

### Lượt 1

```text
Hãy thực hiện Phần A trong thư mục todo-sprint hiện tại. Chỉ được sửa duy nhất tệp src/filters.js, tuyệt đối không sửa test/, package.json, src/render.js, src/app.js hay bất kỳ tệp nào khác.

Yêu cầu hàm filterByStatus(tasks, status) trong src/filters.js:
1. Quy ước hoàn thành: Một việc được coi là đã xong khi và chỉ khi task.done === true. Mọi giá trị khác (false, undefined, 'false', 1,...) đều là chưa xong.
2. Xử lý tham số status:
   - Nếu status là chuỗi: bỏ khoảng trắng hai đầu (.trim()) và chuyển về chữ thường (.toLowerCase()).
   - 'all': trả về tất cả các việc.
   - 'active': trả về các việc chưa xong (task.done !== true).
   - 'done': trả về các việc đã xong (task.done === true).
   - Mọi giá trị khác ba giá trị trên (kể cả undefined, null, số, chuỗi rỗng, chuỗi lạ): trả về tất cả các việc, không báo lỗi.
3. Không làm thay đổi mảng tasks gốc truyền vào, luôn trả về một mảng mới giữ nguyên thứ tự ban đầu.
4. Giữ nguyên cấu trúc module và chữ ký hàm có sẵn trong src/filters.js, không dùng thư viện ngoài.

Sau khi viết xong:
- Chạy npm test để kiểm tra (các test của Phần A và test cũ phải pass).
- Chạy git status --short và git diff để kiểm tra chỉ có src/filters.js thay đổi.
- Chạy node -e kiểm tra nhanh trường hợp filterByStatus(tasks, ' Done ') và filterByStatus(tasks).
```

### Lượt 2

```text
Hãy thực hiện Phần B trong thư mục todo-sprint hiện tại. Chỉ được sửa duy nhất tệp src/report.js, không sửa bất kỳ tệp nào khác.

Yêu cầu hàm countOverdueByAssignee(tasks, now) trong src/report.js:
1. Kiểm tra tham số now:
   - now phải là đối tượng Date hợp lệ (now instanceof Date && !Number.isNaN(now.getTime())). Nếu không hợp lệ (null, undefined, chuỗi, số, Invalid Date,...), ném lỗi: throw new Error('Thời điểm không hợp lệ').
2. Xác định ngày hôm nay theo giờ máy từ now:
   - Lấy năm, tháng, ngày theo giờ địa phương của máy từ now (now.getFullYear(), now.getMonth() + 1, now.getDate()) để tạo chuỗi YYYY-MM-DD (hoặc so sánh năm-tháng-ngày cục bộ).
   - Việc quá hạn là việc chưa xong (task.done !== true) VÀ có hạn due (dạng chuỗi YYYY-MM-DD hợp lệ, không null, không rỗng) nhỏ hơn (<) ngày hiện tại của now theo giờ máy. Nếu due trùng đúng ngày của now thì chưa quá hạn.
   - Đảm bảo chạy đúng ở mọi múi giờ của máy (không dùng toISOString() vì bị lệch sang UTC).
3. Gom nhóm theo người phụ trách (assignee):
   - Nếu task.assignee là chuỗi: bỏ khoảng trắng hai đầu (.trim()). Nếu sau khi trim là chuỗi rỗng, hoặc assignee là null/undefined/không phải chuỗi, gán tên là 'Chưa giao'.
   - Trả về object với key là tên người phụ trách và value là số lượng việc quá hạn. Chỉ đưa vào object những người có ít nhất 1 việc quá hạn; nếu không có ai quá hạn thì trả về {}.
4. Không làm thay đổi mảng tasks hay các object việc bên trong.

Sau khi viết xong:
- Chạy npm test để kiểm tra các test của Phần B đều pass.
- Chạy git status --short và git diff để xác nhận chỉ có src/report.js thay đổi.
- Chạy node -e kiểm tra với new Date(2026, 11, 7, 9, 0) và new Date(2026, 11, 8, 0, 30).
```

### Lượt 3

```text
Hãy thực hiện Phần C trong thư mục todo-sprint hiện tại. Chỉ được sửa duy nhất tệp src/tasks.js, tuyệt đối không xóa dữ liệu mẫu hay sửa các hàm có sẵn khác trong src/tasks.js.

Yêu cầu hàm renameTask(list, id, newTitle) trong src/tasks.js:
1. Kiểm tra dữ liệu nhập newTitle (ném Error với thông báo chính xác từng ký tự):
   - Nếu typeof newTitle !== 'string' hoặc newTitle.trim() === '':
     throw new Error('Tiêu đề phải là chuỗi khác rỗng');
   - Đặt trimmedTitle = newTitle.trim(). Nếu trimmedTitle.length > 60:
     throw new Error('Tiêu đề tối đa 60 ký tự');
2. Tìm công việc theo id trong list:
   - Nếu không tìm thấy phần tử nào có task.id === id:
     throw new Error(`Không có việc ${id}`);
3. Trả về danh sách mới:
   - Không làm thay đổi mảng list gốc hay các object bên trong list.
   - Trả về mảng mới, trong đó phần tử có task.id === id được cập nhật title thành trimmedTitle (giữ nguyên các thuộc tính khác), các phần tử còn lại giữ nguyên.

Sau khi viết xong:
- Chạy npm test để kiểm tra các test Phần C pass.
- Chạy git status --short và git diff để kiểm tra chỉ có src/tasks.js thay đổi.
```
