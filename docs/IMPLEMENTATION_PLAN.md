# Kế hoạch triển khai

## Đã thực hiện trong phiên này

1. Phân tích HTML, tách và seed toàn bộ 5 tình huống gốc.
2. Thiết kế schema, migration, API, xác thực Admin và phân quyền cơ bản.
3. Xây dựng giao diện học sinh responsive và luồng luyện tập, phiếu ẩn danh, phản hồi, tra cứu.
4. Xây dựng Admin Dashboard, quản lý phiếu, chuyên đề và tình huống.
5. Đơn giản hóa biểu mẫu Admin thành câu hỏi, 4 đáp án A–D, đáp án đúng, giải thích và XP; nhóm câu hỏi theo chuyên đề.

## Cần hoàn thiện trước production

1. Nhận và đối chiếu tài liệu Word gốc; bổ sung nội dung/tình huống còn thiếu, đạt ít nhất 25 tình huống.
2. Trình biên tập phân nhánh nhiều bước và engine duyệt đồ thị; schema đã có node nhưng UI/API hiện dùng lựa chọn một bước.
3. Hoàn thiện upload ảnh với quét malware chuyên dụng, xóa metadata nhạy cảm và giới hạn request tại reverse proxy; luồng hiện tại đã giới hạn 2 MB và kiểm tra signature PNG/JPG/WebP.
4. Trang quản lý nội dung cẩm nang, SOS, cảnh báo; FAQ; biểu đồ phân tích sâu, CSV và nghiên cứu pre/post-test.
5. Rate limit phân tán, chính sách lưu giữ dữ liệu, giám sát, backup, kiểm thử tích hợp với PostgreSQL thật và kiểm thử responsive bằng trình duyệt.

Các mục trên là công việc còn lại, không được trình bày như chức năng đã hoàn thành.
