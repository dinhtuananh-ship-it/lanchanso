# Database schema

Schema đầy đủ ở `prisma/schema.prisma`, migration ban đầu ở `prisma/migrations/20261209000000_init/migration.sql`.

| Nhóm | Bảng | Vai trò |
| --- | --- | --- |
| Quản trị | AdminUser, AuditLog | Tài khoản và lịch sử thao tác |
| Học liệu | Topic, Scenario, ScenarioOption, ScenarioNode, ScenarioNodeOption | Chuyên đề, tình huống và cấu trúc mở rộng phân nhánh |
| Luyện tập | PracticeSession, PracticeAnswer | Phiên ẩn danh và đáp án duy nhất mỗi tình huống |
| Phòng khám | AnonymousTicket, TicketMessage, TicketStatusHistory, TicketAttachment | Phiếu, phản hồi, trạng thái và cấu trúc mở rộng ảnh |
| Nội dung | HandbookContent, Alert | Nội dung xuất bản và cảnh báo |
| Đo lường | AnalyticsEvent | Lượt trả lời, phiếu gửi theo thời gian |

`accessHash` và `tokenHash` là SHA-256 của token ngẫu nhiên; không lưu mã tra cứu gốc. Khóa ngoại, unique, index, `createdAt`, `updatedAt` được khai báo trong schema. Xóa mềm áp dụng cho Topic và Scenario.
