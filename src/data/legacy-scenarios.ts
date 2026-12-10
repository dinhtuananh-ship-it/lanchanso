export interface LegacyScenario {
  id: number;
  shortTitle: string;
  fullTitle: string;
  platform: string;
  badgeName: string;
  badgeIcon: string;
  avatarText: string;
  avatarBg: string;
  senderName: string;
  senderSub: string;
  messageHTML: string;
  question: string;
  options: { id: string; text: string; isCorrect: boolean; analysis?: string; trapTitle?: string; trapConsequence?: string; violatedFlags?: string[]; violatedRule?: string }[];
}
export const LEGACY_SCENARIOS: LegacyScenario[] = [
            {
                id: 1,
                shortTitle: "Link bình chọn & QR",
                fullTitle: "Bẫy 1: Link bình chọn & Mã QR độc hại",
                platform: "Zalo / Cổng trường",
                badgeName: "Mắt Thần Tên Miền",
                badgeIcon: "fa-eye",
                avatarText: "ĐT",
                avatarBg: "bg-brand-600",
                senderName: "Đoàn Trường - Cuộc thi Gương Mặt Thanh Lịch",
                senderSub: "Tin nhắn chuyển tiếp • Cách đây 2 phút",
                messageHTML: `
                    <p class="mb-2">Chào bạn, lớp bạn đang dẫn đầu vòng bình chọn <strong>"Gương mặt thanh lịch THPT A Duy Tiên"</strong>! Nhấn vào đường dẫn dưới đây để xác nhận bình chọn và nhận gói <strong>Data 5G miễn phí 30 ngày</strong>:</p>
                    <div class="p-3 rounded-xl bg-white border border-slate-300 font-mono text-xs text-brand-700 break-all">
                        https://binhchon-thptaduy-tien.xyz/vote-data5g
                    </div>
                    <p class="text-[11px] text-rose-600 font-semibold mt-2">
                        <i class="fa-solid fa-clock mr-1"></i> Hạn bình chọn chốt sổ trong 15 phút nữa!
                    </p>
                `,
                question: "Bạn sẽ xử lý thế nào trong tình huống này?",
                options: [
                    {
                        id: "A",
                        text: "Bấm ngay vào link để bình chọn cho lớp và đăng nhập tài khoản Facebook nhận Data 5G kẻo hết hạn.",
                        isCorrect: false,
                        trapTitle: "BẠN ĐÃ SẬP BẪY TÊN MIỀN GIẢ MẠO (.XYZ)!",
                        trapConsequence: "Trang web giả mạo thu thập mật khẩu Facebook/Zalo của bạn, sau đó dùng tài khoản của bạn nhắn tin lừa đảo bạn bè hoặc chiếm quyền truy cập.",
                        violatedFlags: [
                            "Cờ Đỏ 01 (Bất thường cảm xúc): Ép gấp trong 15 phút và hứa tặng Data 5G miễn phí.",
                            "Cờ Đỏ 03 (Bất thường danh tính): Tên miền dùng đuôi lạ .xyz và thêm dấu gạch ngang không chính thống."
                        ],
                        violatedRule: "Vi phạm Nguyên tắc '6 KHÔNG' (Số 3: Không bấm link không rõ nguồn gốc) và không thực hiện Dừng lại 10s (S)."
                    },
                    {
                        id: "B",
                        text: "Dừng lại, soi kỹ tên miền (.xyz), không bấm link lạ; tự mở Fanpage chính thức của Đoàn trường để kiểm chứng thông tin.",
                        isCorrect: true,
                        analysis: "Chuẩn xác theo quy trình S – V – P – R! Bạn đã nhận diện đúng đuôi tên miền đáng ngờ (.xyz), lời dụ dỗ Data 5G và kiểm chứng qua kênh chính thống của nhà trường."
                    },
                    {
                        id: "C",
                        text: "Chuyển tiếp link này ngay cho nhóm lớp để mọi người cùng bấm bình chọn cho nhanh.",
                        isCorrect: false,
                        trapTitle: "BẠN VÔ TÌNH PHÁT TÁN LINK ĐỘC HẠI CHO CẢ LỚP!",
                        trapConsequence: "Nhiều bạn trong lớp bấm vào link giả mạo sẽ bị mất tài khoản mạng xã hội hàng loạt.",
                        violatedFlags: [
                            "Cờ Đỏ 01 & Cờ Đỏ 03: Chưa xác minh tính chính thống của đường dẫn trước khi lan truyền."
                        ],
                        violatedRule: "Chưa thực hiện bước V – VERIFY (Kiểm chứng) trước khi tương tác hoặc chia sẻ."
                    }
                ]
            },
            {
                id: 2,
                shortTitle: "Nhờ nhận hộ OTP",
                fullTitle: "Bẫy 2: Chiếm tài khoản & Nhờ nhận hộ mã OTP",
                platform: "Messenger Bạn Thân",
                badgeName: "Két Sắt OTP",
                badgeIcon: "fa-key",
                avatarText: "MH",
                avatarBg: "bg-indigo-600",
                senderName: "Minh Hoàng (10A4)",
                senderSub: "Đang hoạt động",
                messageHTML: `
                    <p class="mb-2">Ê cậu, SIM tớ đang lỗi không nhận được mã xác nhận đăng ký tài khoản thi thử, tớ vừa bấm gửi mã về số điện thoại cậu đấy.</p>
                    <p class="font-semibold text-slate-900">Mã OTP 6 số về máy cậu thì chụp hoặc đọc gấp cho tớ nhé, sắp hết giờ rồi!</p>
                `,
                question: "Điện thoại của bạn vừa nhận tin nhắn chứa mã OTP 6 số. Phản ứng của bạn là gì?",
                options: [
                    {
                        id: "A",
                        text: "Đọc ngay dãy 6 số OTP cho Minh Hoàng vì là bạn cùng lớp đang cần gấp.",
                        isCorrect: false,
                        trapTitle: "BẠN ĐÃ TRAO CHÌA KHÓA TÀI KHOẢN CHO KẺ GIAN!",
                        trapConsequence: "Tài khoản của bạn (hoặc ví điện tử/dịch vụ liên kết) có thể bị đặt lại mật khẩu hoặc chiếm quyền điều khiển ngay lập tức. Tài khoản nhắn tin có thể đã bị hacker chiếm trước đó.",
                        violatedFlags: [
                            "Cờ Đỏ 01 (Bất thường cảm xúc): Giục gấp 'sắp hết giờ'.",
                            "Cờ Đỏ 02 (Bất thường yêu cầu): Đòi cung cấp mã xác thực OTP 6 số."
                        ],
                        violatedRule: "Vi phạm Nguyên tắc '6 KHÔNG' (Số 1: Tuyệt đối không gửi mã OTP, mật khẩu, mã PIN cho bất kỳ ai)."
                    },
                    {
                        id: "B",
                        text: "Tuyệt đối không gửi mã OTP; thoát Messenger và gọi điện thoại trực tiếp vào số di động quen thuộc của Minh Hoàng để xác minh.",
                        isCorrect: true,
                        analysis: "Rất tỉnh táo! Mã OTP là lớp khóa bảo vệ cá nhân – không bao giờ chia sẻ cho bất kỳ ai, kể cả tài khoản mang tên bạn thân khi chưa kiểm chứng qua kênh độc lập."
                    },
                    {
                        id: "C",
                        text: "Chụp ảnh màn hình tin nhắn chứa mã OTP gửi qua Messenger cho chắc chắn.",
                        isCorrect: false,
                        trapTitle: "LỘ TOÀN BỘ NỘI DUNG TIN NHẮN & MÃ OTP!",
                        trapConsequence: "Kẻ gian có đầy đủ mã xác thực để chiếm quyền tài khoản.",
                        violatedFlags: [
                            "Cờ Đỏ 02: Đáp ứng yêu cầu cung cấp mã OTP."
                        ],
                        violatedRule: "Vi phạm quy tắc bảo mật mã OTP và bước P – PROTECT."
                    }
                ]
            },
            {
                id: 3,
                shortTitle: "CTV & Chuyển nhầm",
                fullTitle: "Bẫy 3: CTV việc nhẹ & Chuyển nhầm tiền",
                platform: "SMS / Telegram",
                badgeName: "Tỉnh Táo Dòng Tiền",
                badgeIcon: "fa-sack-dollar",
                avatarText: "TT",
                avatarBg: "bg-amber-600",
                senderName: "Tuyển CTV Online / Thông báo giao dịch",
                senderSub: "Tin nhắn mời làm việc & liên kết",
                messageHTML: `
                    <p class="mb-2"><strong>[Thông báo CTV]:</strong> Làm cộng tác viên chốt đơn online tại nhà, thu nhập <strong>500.000đ - 1.200.000đ/ngày</strong>. Để mở khóa nhiệm vụ đầu tiên và nhận hoàn tiền hoa hồng ngay, vui lòng chuyển cọc <strong>300.000đ</strong> hoặc bấm link xác nhận hoàn trả.</p>
                `,
                question: "Bạn nên hành động như thế nào trước lời mời này?",
                options: [
                    {
                        id: "A",
                        text: "Chuyển trước 300.000đ tiền cọc để thử nhiệm vụ đầu tiên vì số tiền không quá lớn.",
                        isCorrect: false,
                        trapTitle: "BẠN ĐÃ RƠI VÀO BẪY 'NHIỆM VỤ TREO CỌC'!",
                        trapConsequence: "Sau khi chuyển cọc, kẻ lừa đảo sẽ viện cớ lỗi hệ thống để yêu cầu nạp thêm tiền 'giải ngân' rồi chặn liên lạc và chiếm đoạt toàn bộ.",
                        violatedFlags: [
                            "Cờ Đỏ 01 (Bất thường cảm xúc): Hứa hẹn 'việc nhẹ lương cao' bất thường.",
                            "Cờ Đỏ 02 (Bất thường yêu cầu): Yêu cầu chuyển tiền đặt cọc/phí nhiệm vụ."
                        ],
                        violatedRule: "Vi phạm Nguyên tắc '6 KHÔNG' (Số 5: Không chuyển tiền đặt cọc/phí mở khóa nhiệm vụ)."
                    },
                    {
                        id: "B",
                        text: "Từ chối, không chuyển tiền cọc và không bấm link lạ; nếu liên quan giao dịch tiền bạc thì tự mở App ngân hàng gốc để kiểm tra số dư thực tế.",
                        isCorrect: true,
                        analysis: "Chính xác! Việc làm thêm chính thống không bắt đóng tiền cọc mở nhiệm vụ, và mọi biến động tiền bạc chỉ tin khi kiểm tra trực tiếp trên ứng dụng ngân hàng chính chủ."
                    },
                    {
                        id: "C",
                        text: "Gửi ảnh chụp CCCD để họ làm hồ sơ cộng tác viên trước rồi tính sau.",
                        isCorrect: false,
                        trapTitle: "LỘ GIẤY TỜ TÙY THÂN (CCCD)!",
                        trapConsequence: "Ảnh CCCD có thể bị lợi dụng để mở tài khoản ảo hoặc lừa đảo người khác.",
                        violatedFlags: [
                            "Cờ Đỏ 02: Yêu cầu thông tin nhạy cảm khi chưa xác minh."
                        ],
                        violatedRule: "Vi phạm Nguyên tắc '6 KHÔNG' (Số 2: Không gửi ảnh CCCD, thẻ học sinh lên kênh không tin cậy)."
                    }
                ]
            },
            {
                id: 4,
                shortTitle: "GVCN & AI Deepfake",
                fullTitle: "Bẫy 4: Giả danh GVCN & AI Deepfake 3 giây",
                platform: "Zalo / Video Call",
                badgeName: "Khiên Chắn Deepfake",
                badgeIcon: "fa-user-shield",
                avatarText: "DF",
                avatarBg: "bg-rose-600",
                senderName: "Cuộc gọi video 3 giây (Mờ nhòe)",
                senderSub: "Hình ảnh giật lag • Ngắt máy nhanh",
                messageHTML: `
                    <p class="mb-2">Một cuộc gọi video ngắn chỉ kéo dài <strong>3 giây</strong> với hình ảnh mờ nhòe, giật lag, giọng nói giống người thân/người quen báo đang gặp sự cố khẩn cấp cần chuyển tiền gấp, sau đó cúp máy ngay với lý do <em>"sắp hết pin / mất sóng"</em>.</p>
                `,
                question: "Khi gặp tình huống nghi vấn AI Deepfake hoặc giả danh gấp, bạn làm gì?",
                options: [
                    {
                        id: "A",
                        text: "Hoảng loạn chuyển tiền ngay vì thấy khuôn mặt và giọng nói rất giống người quen.",
                        isCorrect: false,
                        trapTitle: "BẠN ĐÃ MẮC BẪY CÔNG NGHỆ GIẢ MẠO AI DEEPFAKE!",
                        trapConsequence: "Công nghệ Deepfake có thể giả giọng nói và khuôn mặt trong đoạn video ngắn chỉ vài giây để ép nạn nhân chuyển tiền trong lúc hoảng loạn.",
                        violatedFlags: [
                            "Cờ Đỏ 01 (Bất thường cảm xúc): Gây hoảng loạn, thúc ép khẩn cấp.",
                            "Cờ Đỏ 03 (Bất thường danh tính): Video ngắn bất thường, mờ nhòe, ngắt kết nối nhanh."
                        ],
                        violatedRule: "Bỏ qua bước S – STOP (Dừng lại) và V – VERIFY qua kênh độc lập."
                    },
                    {
                        id: "B",
                        text: "Giữ bình tĩnh, ngắt liên lạc trên ứng dụng, gọi lại số di động thường dùng và xác thực bằng 'Mật khẩu Gia đình' (hoặc hỏi nhóm lớp/kiểm chứng trực tiếp).",
                        isCorrect: true,
                        analysis: "Tuyệt vời! Giao thức 'Mật khẩu Gia đình' và việc gọi lại qua số điện thoại quen thuộc giúp bẻ gãy hoàn toàn kịch bản giả mạo Deepfake."
                    },
                    {
                        id: "C",
                        text: "Nhắn tin hỏi lại ngay trên chính tài khoản vừa gọi mà không kiểm chứng qua kênh khác.",
                        isCorrect: false,
                        trapTitle: "RỦI RO TIẾP TỤC BỊ DẪN DẮT BỞI KẺ GIẢ MẠO!",
                        trapConsequence: "Kẻ lừa đảo sẽ tiếp tục dùng lý do khẩn cấp để thúc ép bạn chuyển tiền.",
                        violatedFlags: [
                            "Cờ Đỏ 03: Chưa xác minh danh tính qua kênh độc lập."
                        ],
                        violatedRule: "Chưa thực hiện bước V – VERIFY đúng chuẩn."
                    }
                ]
            },
            {
                id: 5,
                shortTitle: "Game & Biên lai giả",
                fullTitle: "Bẫy 5: Lừa đảo Game & Biên lai giả (Fake Bill)",
                platform: "MXH / Giao dịch Game",
                badgeName: "Vệ Binh Tài Khoản",
                badgeIcon: "fa-gamepad",
                avatarText: "GM",
                avatarBg: "bg-purple-600",
                senderName: "Shop Acc / Tặng Quà Miễn Phí",
                senderSub: "Quảng cáo & Ảnh chụp biên lai",
                messageHTML: `
                    <p class="mb-2">Quảng cáo <strong>tặng skin/vật phẩm game miễn phí</strong> yêu cầu đăng nhập tài khoản game/MXH; hoặc người mua gửi ảnh chụp <strong>biên lai chuyển khoản (Fake Bill)</strong> báo đã chuyển tiền và giục giao tài khoản ngay.</p>
                `,
                question: "Cách bảo vệ an toàn nhất trong tình huống này là gì?",
                options: [
                    {
                        id: "A",
                        text: "Đăng nhập tài khoản vào trang tặng quà để nhận skin miễn phí hoặc giao tài khoản ngay khi thấy ảnh biên lai.",
                        isCorrect: false,
                        trapTitle: "MẤT TÀI KHOẢN GAME / TÀI KHOẢN CÁ NHÂN!",
                        trapConsequence: "Ảnh biên lai chuyển khoản có thể bị chỉnh sửa giả mạo dễ dàng, còn trang tặng quà lạ sẽ đánh cắp thông tin đăng nhập của bạn.",
                        violatedFlags: [
                            "Cờ Đỏ 01 & Cờ Đỏ 02: Lợi dụng lòng tham/sự vội vàng để lấy quyền truy cập hoặc tài sản."
                        ],
                        violatedRule: "Vi phạm nguyên tắc bảo vệ tài khoản và xác thực giao dịch."
                    },
                    {
                        id: "B",
                        text: "Không đăng nhập tài khoản trên trang lạ; chỉ xác nhận giao dịch khi chính ứng dụng ngân hàng của bạn báo biến động cộng số dư khả dụng.",
                        isCorrect: true,
                        analysis: "Chính xác! Ảnh chụp màn hình biên lai không phải bằng chứng chắc chắn – chỉ số dư thực tế trên ứng dụng ngân hàng chính chủ mới đáng tin cậy."
                    },
                    {
                        id: "C",
                        text: "Cài thêm tệp ứng dụng (.apk) được gửi kèm để 'tăng tốc nhận quà'.",
                        isCorrect: false,
                        trapTitle: "NGUY CƠ CÀI MÃ ĐỘC LÊN ĐIỆN THOẠI!",
                        trapConsequence: "Tệp .apk ngoài kho ứng dụng chính thức có thể chứa mã độc đánh cắp dữ liệu và quyền điều khiển.",
                        violatedFlags: [
                            "Cờ Đỏ 02 & Cờ Đỏ 03: Tệp cài đặt ngoài luồng không rõ nguồn gốc."
                        ],
                        violatedRule: "Vi phạm Nguyên tắc '6 KHÔNG' (Số 4: Không cài tệp ứng dụng ngoài luồng .apk, .mobileconfig)."
                    }
                ]
            }
        ];

