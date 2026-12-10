# Lá Chắn An Toàn Mạng – THPT A Duy Tiên

Website giáo dục an toàn số của dự án KHKT lớp 10A4. Kế thừa 5 tình huống và cẩm nang từ HTML gốc, bổ sung backend PostgreSQL, Admin và phiếu ẩn danh có thể tra cứu.

## Chạy local

Yêu cầu Node.js 20+ và PostgreSQL 16. Có thể dùng Docker Compose cho database.

```powershell
Copy-Item .env.example .env
# Sửa NEXTAUTH_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD trong .env.
docker compose up -d db
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

Mở `http://localhost:3000`. Admin tại `/admin/login` dùng email và mật khẩu đã đặt trong `.env`. `ADMIN_PASSWORD` phải dài ít nhất 12 ký tự. Không commit `.env`.

Trong Admin, vào **Tình huống** để thêm câu hỏi. Chọn chuyên đề, nhập câu hỏi, 4 đáp án A–D, chọn một đáp án đúng, nhập giải thích và XP. Mỗi câu hỏi là một mục riêng trong chương; có thể tạo nhiều câu trong cùng chuyên đề.

Học sinh có thể tạo tài khoản tại `/account/register` bằng họ tên, email và mật khẩu (tối thiểu 12 ký tự), hoặc đăng nhập tại `/account/login`. Trong Admin, mục **Người dùng** hiển thị hồ sơ và tiến độ, không hiển thị mật khẩu; Admin có thể khóa hoặc mở khóa tài khoản.

Nếu đã có PostgreSQL, chỉnh `DATABASE_URL` và `DIRECT_URL` cùng trỏ tới database local, rồi bỏ qua Docker. Với môi trường production, xem [hướng dẫn Vercel và Neon](docs/DEPLOY_VERCEL_NEON.md).

## Kiểm tra

```powershell
npx prisma validate
npm run typecheck
npm run build
```

## Trạng thái

Các luồng cốt lõi đã có mã nguồn và migration. Chưa kiểm thử end-to-end với database trong môi trường tạo dự án vì không có PostgreSQL/Docker chạy sẵn. Xem `docs/IMPLEMENTATION_PLAN.md` để biết những phần còn cần hoàn thiện trước khi triển khai production.
