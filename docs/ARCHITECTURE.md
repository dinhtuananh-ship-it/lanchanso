# Kiến trúc

Next.js App Router chia hai khu vực: website học sinh và Admin Dashboard. Các trang tương tác gọi Route Handlers trong `src/app/api`. Dữ liệu lưu PostgreSQL qua Prisma. UI dùng React, TypeScript strict, Tailwind CSS cùng các class thiết kế riêng, Lucide, Recharts, React Hook Form, Zod và Sonner.

## Luồng chính

1. Seed nhập 5 tình huống từ HTML gốc vào `Topic`, `Scenario`, `ScenarioOption`.
2. Học sinh bắt đầu phiên: server cấp cookie ngẫu nhiên HttpOnly; hash token nằm trong `PracticeSession`.
3. Học sinh có thể đăng ký/đăng nhập bằng cookie HttpOnly; mật khẩu lưu bằng bcrypt. Phiên luyện tập liên kết tài khoản nếu đã đăng nhập. Khi học sinh chọn phương án, server tra đáp án từ database và lưu `PracticeAnswer`; client không gửi điểm.
4. Học sinh gửi phiếu: server kiểm tra dữ liệu nhạy cảm, tạo mã tra cứu 192 bit bằng CSPRNG, chỉ lưu hash vào database. Người giữ mã gọi API lookup để xem phản hồi.
5. Admin đăng nhập bằng Auth.js Credentials; mật khẩu bcrypt, session JWT 8 giờ. Mỗi API Admin kiểm tra session và vai trò, đồng thời ghi AuditLog cho thay đổi.
6. Dashboard tính số liệu từ database, không có KPI giả.

## Bảo mật và giới hạn

- Các thao tác đổi dữ liệu kiểm tra Origin cùng trang. Cookie phiên luyện tập đặt SameSite=Lax và HttpOnly.
- React escape văn bản; không render HTML người dùng nhập. URL nghi vấn không thành liên kết.
- Giới hạn gửi và tra cứu phiếu đang dùng bộ nhớ tiến trình. Trước khi chạy nhiều instance, chuyển sang Redis hoặc cơ chế chia sẻ khác.
- Auth.js Credentials cần rate limit phân tán tại reverse proxy trước khi mở truy cập công khai.
- Tài khoản học sinh dùng token phiên ngẫu nhiên HttpOnly, chỉ lưu hash token trong database. Khóa tài khoản thu hồi token và chặn các phiên luyện tập hiện tại.
- Ảnh đính kèm lưu dạng bytes trong PostgreSQL, giới hạn 2 MB và kiểm tra signature; chỉ API Admin có session mới trả dữ liệu dưới dạng tải xuống. Trước production cần thêm giới hạn kích thước request ở reverse proxy và quét malware chuyên dụng.
- Cần cấu hình chính sách lưu giữ/xóa phiếu và log cho đơn vị vận hành trước khi đưa vào production.
