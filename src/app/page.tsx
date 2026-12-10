import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, BookOpen, CircleHelp, Fingerprint, Gamepad2, KeyRound, ScanSearch, Siren, Smartphone, Wallet } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

const skills = [
  { number: "01", title: "Nhận biết", text: "Người lạ có thể giả danh cơ quan, ngân hàng hoặc người quen qua cuộc gọi, tin nhắn, mạng xã hội, website và ứng dụng." },
  { number: "02", title: "Phát hiện", text: "Để ý lời thúc giục, tên miền sai khác, tài khoản lạ, yêu cầu mã OTP, thông tin cá nhân hoặc chuyển tiền trước." },
  { number: "03", title: "Xử lý", text: "Dừng tương tác, liên hệ đơn vị chính thức, lưu bằng chứng và báo người có thể hỗ trợ ngay khi nghi ngờ." },
  { number: "04", title: "Phòng tránh", text: "Kiểm tra nguồn tin, bảo vệ thông tin cá nhân, dùng mật khẩu riêng và bật xác thực hai lớp." },
  { number: "05", title: "Bảo vệ", text: "Ghi nhớ 3 nguyên tắc vàng và 6 điều không làm để giữ an toàn cho bản thân và người xung quanh." },
];
const warningSigns = [
  { icon: Smartphone, title: "Cuộc gọi, tin nhắn", text: "Người gọi tự xưng là cơ quan hoặc ngân hàng, gây áp lực phải cung cấp dữ liệu hay chuyển tiền ngay." },
  { icon: ScanSearch, title: "Link và mã QR", text: "Địa chỉ gần giống website thật, dẫn đến biểu mẫu đăng nhập hoặc trang yêu cầu thông tin tài khoản." },
  { icon: Fingerprint, title: "Mạng xã hội, deepfake", text: "Tài khoản người quen nhắn vay tiền gấp, video hoặc giọng nói quen nhưng chưa được xác minh qua kênh khác." },
  { icon: KeyRound, title: "Ứng dụng, tệp lạ", text: "Lời mời cài ứng dụng ngoài cửa hàng chính thức, mở tệp đính kèm hoặc cấp quyền truy cập không cần thiết." },
];
const goldenRules = [
  { title: "Chậm lại", text: "Đừng để lời thúc giục quyết định thay bạn. Dành vài phút kiểm tra trước khi bấm, gửi hoặc chuyển tiền." },
  { title: "Kiểm tra tại chỗ", text: "Tự tìm số điện thoại hoặc website chính thức rồi liên hệ lại; đừng dùng đường dẫn do người lạ gửi." },
  { title: "Dừng lại, không gửi", text: "Nếu chưa chắc chắn, không đưa mã OTP, mật khẩu, thông tin cá nhân hoặc tiền cho bên yêu cầu." },
];
const sixDonts = [
  "Không cung cấp thông tin cá nhân hoặc tài khoản cho người chưa xác minh.",
  "Không tin ngay lời mời kết bạn, đầu tư hay làm nhiệm vụ từ tài khoản lạ.",
  "Không mở link, tệp hoặc ứng dụng từ nguồn không rõ ràng.",
  "Không làm theo cuộc gọi tự xưng cơ quan chức năng để điều tra hay thu tiền.",
  "Không đặt cọc hoặc chuyển khoản trước cho người lạ.",
  "Không tin lời hứa quà tặng, lợi nhuận cao hay việc nhẹ lương cao quá dễ dàng.",
];
const topics = [
  { icon: ScanSearch, title: "Link giả & QR độc hại", text: "Nhận diện tên miền lạ và lời mời bình chọn gấp." },
  { icon: KeyRound, title: "Tài khoản & OTP", text: "Giữ kín mã xác thực dù người hỏi là bạn thân." },
  { icon: Wallet, title: "Lừa đảo tài chính", text: "Tránh bẫy đặt cọc, chuyển nhầm và lợi nhuận phi thực tế." },
  { icon: Fingerprint, title: "Giả danh & Deepfake", text: "Kiểm chứng giọng nói, khuôn mặt qua kênh độc lập." },
  { icon: Gamepad2, title: "Mua sắm & Game", text: "Phân biệt biên lai thật và trang tặng quà giả." },
];

export default function Home() {
  return <><SiteHeader /><main>
    <section className="hero"><div className="container hero-grid">
      <div>
        <span className="eyebrow" style={{ color: "#67e8f9" }}>LÁ CHẮN AN TOÀN MẠNG · THPT A DUY TIÊN</span>
        <h1>Bình tĩnh trước bẫy lừa trên mạng.</h1>
        <p className="lead">Nhận ra dấu hiệu đáng ngờ, biết cách xử lý khi gặp sự cố và luyện phản xạ an toàn qua các tình huống gần gũi.</p>
        <div className="hero-actions">
          <Link className="btn btn-primary" href="#ky-nang">Xem hướng dẫn <ArrowUpRight size={18} /></Link>
          <Link className="btn btn-light" href="/training"><Gamepad2 size={18} />Bắt đầu luyện tập</Link>
          <Link className="btn btn-outline" href="/handbook"><BookOpen size={18} />Đọc Cẩm nang</Link>
        </div>
        <div className="stat-strip"><div><strong>05</strong>nhóm kỹ năng</div><div><strong>03</strong>nguyên tắc vàng</div><div><strong>06</strong>điều không làm</div></div>
      </div>
      <div className="hero-art"><Image className="hero-illustration" src="/images/hero-students-online-safety.webp" alt="Hai học sinh cùng kiểm tra tin nhắn đáng ngờ trên điện thoại" width={1400} height={788} priority sizes="(max-width: 900px) 100vw, 46vw" /></div>
    </div></section>

    <section className="section" id="ky-nang"><div className="container">
      <div className="section-head"><span className="eyebrow">BẮT ĐẦU TỪ ĐÂY</span><h2>5 kỹ năng để tự bảo vệ</h2><p className="lead">Tóm tắt những điều cần biết từ tài liệu truyền thông phòng tránh lừa đảo trực tuyến.</p></div>
      <div className="guide-steps">{skills.map(skill => <article className="card card-pad guide-step" key={skill.number}><span className="guide-number">{skill.number}</span><h3>{skill.title}</h3><p>{skill.text}</p></article>)}</div>
    </div></section>

    <section className="section guide-soft"><div className="container">
      <div className="guide-feature"><div className="section-head"><span className="eyebrow">DẤU HIỆU CẢNH BÁO</span><h2>Lừa đảo có thể đến từ đâu?</h2><p className="lead">Một cuộc gọi quen giọng hoặc trang web có khóa bảo mật vẫn cần được kiểm chứng. Hãy xem cả người gửi, nội dung yêu cầu và đường dẫn.</p></div><Image src="/images/spot-scam-signs.webp" alt="Học sinh đối chiếu tin nhắn đáng ngờ với trang web chính thức" width={1400} height={788} sizes="(max-width: 900px) 100vw, 45vw" /></div>
      <div className="grid grid-2">{warningSigns.map(({ icon: Icon, title, text }) => <article className="card card-pad guide-warning" key={title}><span className="topic-icon"><Icon /></span><div><h3>{title}</h3><p className="muted">{text}</p></div></article>)}</div>
    </div></section>

    <section className="section dark-section"><div className="container">
      <div className="section-head"><span className="eyebrow" style={{ color: "#67e8f9" }}>3 NGUYÊN TẮC VÀNG</span><h2>Trước khi hành động, hãy nhớ 3 điều</h2></div>
      <div className="grid grid-3">{goldenRules.map((rule, index) => <article className="card card-pad" key={rule.title}><span className="step-num">{index + 1}</span><h3 style={{ color: "#0f172a" }}>{rule.title}</h3><p className="muted">{rule.text}</p></article>)}</div>
    </div></section>

    <section className="section"><div className="container">
      <div className="section-head"><span className="eyebrow">QUY TẮC 6 KHÔNG</span><h2>Những việc nên tránh trên mạng</h2></div>
      <div className="grid grid-2">{sixDonts.map((item, index) => <div className="guide-dont" key={item}><span>{String(index + 1).padStart(2, "0")}</span><p>{item}</p></div>)}</div>
    </div></section>

    <section className="section guide-soft"><div className="container">
      <div className="section-head"><span className="eyebrow">NẾU ĐÃ GẶP SỰ CỐ</span><h2>Ưu tiên giảm thiệt hại</h2></div>
      <div className="grid grid-3"><div className="card card-pad"><h3>1. Dừng lại</h3><p className="muted">Ngừng chuyển tiền, không mở thêm liên kết và chặn liên lạc đáng ngờ.</p></div><div className="card card-pad"><h3>2. Bảo vệ tài khoản</h3><p className="muted">Đổi mật khẩu trên kênh chính thức. Nếu liên quan đến tiền, liên hệ ngay ngân hàng.</p></div><div className="card card-pad"><h3>3. Lưu và báo cáo</h3><p className="muted">Giữ tin nhắn, số điện thoại, lịch sử giao dịch và báo người lớn tin cậy hoặc cơ quan chức năng.</p></div></div>
      <div className="guide-actions"><Link className="btn btn-danger" href="/sos"><Siren size={18} />Mở SOS</Link><Link className="btn btn-secondary" href="/clinic"><CircleHelp size={18} />Gửi câu hỏi</Link></div>
    </div></section>

    <section className="section"><div className="container">
      <div className="section-head"><span className="eyebrow">LUYỆN TẬP CÙNG LÁ CHẮN SỐ</span><h2>Áp dụng vào tình huống thật</h2><p className="lead">Chọn một chuyên đề để luyện phản xạ; kết quả được lưu khi bạn đăng nhập.</p></div>
      <div className="grid grid-3">{topics.map(({ icon: Icon, title, text }, index) => <article className="card card-pad topic-card" key={title}><span className="topic-icon"><Icon size={25} /></span><span className="pill" style={{ alignSelf: "flex-start" }}>Chuyên đề {String(index + 1).padStart(2, "0")}</span><h3>{title}</h3><p>{text}</p><Link href="/training">Bắt đầu luyện tập <ArrowUpRight size={15} /></Link></article>)}</div>
      <p className="guide-source-note">Nội dung trang chủ được biên soạn lại từ tài liệu chiến dịch truyền thông phòng tránh lừa đảo trực tuyến; các hướng dẫn chi tiết có trong <Link href="/handbook">Cẩm nang</Link>.</p>
    </div></section>
  </main><SiteFooter /></>;
}
