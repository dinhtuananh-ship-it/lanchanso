# Phân tích dự án gốc

## Nguồn đã xem

- `docs/reference/legacy.html`: mã HTML người dùng cung cấp ngày 09/12/2026, 1.593 dòng.
- Master prompt trong tệp đính kèm của cuộc trò chuyện.
- **Chưa có tài liệu Word** được nhắc đến trong master prompt. Nội dung chưa thể đối chiếu với tài liệu này.
- Repository ban đầu trống, không có cấu hình hay dữ liệu cũ.

## Chức năng kế thừa

- Tên dự án, THPT A Duy Tiên, lớp 10A4, hệ sinh thái 3 lớp Miễn dịch số.
- 5 chuyên đề và toàn bộ 5 tình huống, mỗi tình huống 3 lựa chọn, đáp án và phân tích. Dữ liệu được sao từ HTML vào `src/data/legacy-scenarios.ts` rồi seed vào PostgreSQL.
- Quét nhanh 3 Cờ Đỏ theo từ khóa; chuyển sang module có cấu hình quy tắc trong `src/lib/scan.ts`.
- Cẩm nang 3 Cờ Đỏ, S–V–P–R, 6 KHÔNG, SOS, Mật khẩu Gia đình, checklist.
- Phòng khám ẩn danh và huy hiệu/XP.

## Vấn đề của HTML gốc

- Phiếu chỉ tạo mã ngẫu nhiên 4 chữ số ở client, không lưu vào database; không thể tra cứu hay nhận phản hồi.
- XP lưu `localStorage`, dễ sửa để gian lận; một chuyên đề chỉ có một tình huống.
- Nội dung và UI ở chung một file, dùng `innerHTML` và handler inline.
- Bộ quét từ khóa chỉ tham khảo, không xác minh độ an toàn thực tế.
- Bản gốc hứa phản hồi trong 2 giờ nhưng không có cơ chế bảo đảm; giao diện mới không đưa ra cam kết đó.

## Giả định và phạm vi triển khai

- Mỗi chuyên đề hoàn thành khi trả lời đúng toàn bộ tình huống đã xuất bản; 20 XP/chuyên đề, tối đa 100 XP với 5 chuyên đề mặc định.
- Người học có phiên ẩn danh trong cookie HttpOnly; không thu thập danh tính.
- Không truy cập liên kết nghi vấn; chỉ hiển thị như văn bản.
- Ảnh đính kèm được lưu riêng trong PostgreSQL (giới hạn 2 MB, PNG/JPG/WebP, kiểm tra magic bytes) và chỉ Admin đã xác thực tải xuống. Trình biên tập phân nhánh nhiều bước chưa triển khai.
- Không có PostgreSQL/Docker chạy sẵn trong môi trường hiện tại; migration và seed chưa thể thử với database thực.
