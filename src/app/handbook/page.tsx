"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, BookOpen, CheckCircle2, CircleAlert, LockKeyhole, SearchCheck, ShieldCheck, Siren } from "lucide-react";
import { PublicShell } from "@/components/public-shell";

const chapters = [
  ["nhan-biet", "Nhận biết"],
  ["dau-hieu", "Dấu hiệu cảnh báo"],
  ["xu-ly", "Xử lý sự cố"],
  ["phong-tranh", "Phòng tránh"],
  ["tu-bao-ve", "Tự bảo vệ"],
] as const;

const scamTypes = [
  ["Giả danh người quen hoặc cơ quan", "Kẻ gian có thể dùng ảnh đại diện, tên tài khoản, giọng nói hoặc video giống người thân, giáo viên, ngân hàng hay cơ quan chức năng để yêu cầu chuyển tiền hoặc cung cấp thông tin."],
  ["Link, trang web và mã QR giả", "Tin nhắn dẫn đến trang đăng nhập gần giống dịch vụ thật, biểu mẫu nhận quà hoặc mã QR chuyển khoản. Địa chỉ có thể chỉ khác vài ký tự so với trang chính thức."],
  ["Việc làm, đầu tư và mua bán", "Lời hứa lợi nhuận cao, việc nhẹ lương cao, yêu cầu nạp tiền để mở nhiệm vụ, trả phí nhận quà hoặc đặt cọc trước đều cần được kiểm tra kỹ."],
  ["Ứng dụng và tệp lạ", "Lời mời cài ứng dụng ngoài cửa hàng chính thức, mở tệp đính kèm hoặc cấp quyền truy cập điện thoại có thể khiến dữ liệu và tài khoản bị lộ."],
] as const;

const signals = [
  ["Gây áp lực về thời gian", "Dọa khóa tài khoản, phạt tiền, liên quan vụ án; hoặc nói ưu đãi sắp hết để bạn hành động trước khi kịp suy nghĩ."],
  ["Đòi bí mật và tiền", "Yêu cầu mã OTP, mật khẩu, mã PIN, ảnh giấy tờ, thông tin ngân hàng, chia sẻ màn hình hay chuyển tiền để “xác minh”."],
  ["Nguồn liên hệ không rõ", "Số điện thoại, email, tài khoản mạng xã hội hoặc đường dẫn lạ tự xưng là đơn vị quen thuộc. Tên và ảnh đại diện không chứng minh danh tính."],
  ["Bằng chứng dễ bị làm giả", "Ảnh chụp biên lai, trang web có biểu tượng khóa, giọng nói hay video giống người quen đều có thể bị giả mạo. Hãy xác minh bằng kênh khác."],
] as const;

const response = [
  ["Dừng tương tác", "Không bấm thêm link, không cài ứng dụng, không đọc mã xác thực và không chuyển thêm tiền. Giữ bình tĩnh trước lời thúc giục."],
  ["Bảo vệ tài khoản và giao dịch", "Nếu đã lộ mật khẩu, đổi mật khẩu qua ứng dụng hoặc website chính thức và đăng xuất các phiên lạ. Nếu đã chuyển tiền hoặc lộ thông tin ngân hàng, liên hệ ngân hàng ngay qua số chính thức để được hỗ trợ."],
  ["Lưu bằng chứng", "Giữ tin nhắn, đường dẫn, số điện thoại, tên tài khoản, ảnh chụp cuộc trò chuyện, biên lai và thời gian giao dịch. Không chỉnh sửa bản gốc khi có thể."],
  ["Báo cho người có thể giúp", "Trao đổi với người thân, nhà trường hoặc cơ quan chức năng phù hợp. Báo cáo tài khoản hay nội dung đáng ngờ trên nền tảng đã nhận được chúng."],
] as const;

const prevention = [
  ["Tự tìm kênh chính thức", "Gõ địa chỉ website, mở ứng dụng đã cài sẵn hoặc gọi số điện thoại trên trang chính thức. Không dùng số hoặc link do người đang gây áp lực gửi tới."],
  ["Giữ tài khoản riêng tư", "Dùng mật khẩu dài và khác nhau cho từng dịch vụ; bật xác thực hai lớp; kiểm tra thiết bị và phiên đăng nhập lạ. Không đưa mã OTP cho bất kỳ ai."],
  ["Cẩn thận khi cài đặt", "Cập nhật thiết bị, ứng dụng và trình duyệt; chỉ cài ứng dụng từ nguồn đáng tin cậy; xem quyền ứng dụng yêu cầu trước khi cấp."],
  ["Giảm dữ liệu có thể bị lợi dụng", "Hạn chế công khai số điện thoại, địa chỉ, lịch trình và giấy tờ cá nhân. Sao lưu dữ liệu quan trọng để có thể khôi phục khi gặp sự cố."],
] as const;

const goldenRules = [
  ["Chậm lại", "Tạm dừng khi bị thúc giục, đe dọa hoặc dụ bằng món lợi quá hấp dẫn."],
  ["Kiểm tra độc lập", "Liên hệ lại qua số điện thoại, ứng dụng hoặc website chính thức mà chính bạn tự tìm."],
  ["Dừng nếu chưa chắc", "Không gửi thông tin, mã xác thực hay tiền khi danh tính và yêu cầu chưa được kiểm chứng."],
] as const;

const donts = [
  "Không cung cấp thông tin cá nhân, mật khẩu, mã PIN hay OTP cho người chưa xác minh.",
  "Không tin ngay lời mời kết bạn, đầu tư hoặc làm nhiệm vụ từ tài khoản lạ.",
  "Không mở link, tệp hoặc ứng dụng không rõ nguồn gốc.",
  "Không làm theo cuộc gọi tự xưng cơ quan chức năng để điều tra hay thu tiền.",
  "Không đặt cọc hoặc chuyển khoản trước cho người lạ khi chưa kiểm chứng.",
  "Không tin lời hứa quà tặng, lợi nhuận cao hay việc nhẹ lương cao quá dễ dàng.",
];

const checks = [
  "Tôi dừng lại trước một yêu cầu gấp.",
  "Tôi xác minh qua kênh chính thức tự tìm.",
  "Tôi không chia sẻ OTP hoặc mật khẩu.",
  "Tôi kiểm tra giao dịch trên ứng dụng ngân hàng gốc.",
  "Tôi biết cách lưu bằng chứng và tìm người hỗ trợ.",
];

function InfoCards({ items, numbered = false }: { items: readonly (readonly [string, string])[]; numbered?: boolean }) {
  return <div className="handbook-card-grid">{items.map(([title, text], index) =>
    <article className="card handbook-info-card" key={title}>
      {numbered && <span className="handbook-card-number">{String(index + 1).padStart(2, "0")}</span>}
      <h3>{title}</h3><p>{text}</p>
    </article>
  )}</div>;
}

export default function HandbookPage() {
  const [done, setDone] = useState<number[]>([]);
  return <PublicShell><main>
    <div className="subhero handbook-hero"><div className="container">
      <span className="eyebrow">CẨM NANG AN TOÀN MẠNG</span>
      <h1>Biết dấu hiệu. Chọn cách xử lý.</h1>
      <p>Hướng dẫn chi tiết để nhận diện lừa đảo trực tuyến, bảo vệ tài khoản và bình tĩnh hành động khi gặp sự cố.</p>
      <a className="btn btn-light" href="#muc-luc"><BookOpen size={18} />Bắt đầu đọc</a>
    </div></div>

    <div className="container handbook-layout page">
      <aside className="handbook-sidebar" id="muc-luc" aria-label="Mục lục cẩm nang">
        <div className="handbook-sidebar-inner"><strong>Mục lục</strong>
          <nav>{chapters.map(([id, title], index) => <a href={`#${id}`} key={id}><span>{String(index + 1).padStart(2, "0")}</span>{title}</a>)}</nav>
          <a className="handbook-sidebar-help" href="#can-giup">Cần giúp ngay? <ArrowRight size={16} /></a>
        </div>
      </aside>

      <div className="handbook-content">
        <div className="handbook-intro card"><div className="handbook-intro-copy"><span className="pill">ĐỌC TRONG VÀI PHÚT</span><h2>Hãy bắt đầu bằng một câu hỏi</h2><p>Người liên hệ đang muốn bạn làm gì? Nếu họ yêu cầu bí mật, tiền hoặc một quyết định gấp, hãy dừng lại và kiểm tra qua kênh chính thức. Những mục dưới đây giúp bạn nhận biết từng dấu hiệu và chọn bước tiếp theo.</p></div><Image src="/images/handbook-verify-and-protect.webp" alt="Học sinh cùng người hướng dẫn kiểm tra tin nhắn và bảo vệ tài khoản" width={1400} height={717} sizes="(max-width: 900px) 100vw, 33vw" /></div>

        <section className="handbook-section" id="nhan-biet">
          <div className="handbook-section-heading"><span className="handbook-section-icon"><SearchCheck size={24} /></span><div><span className="eyebrow">01 · NHẬN BIẾT</span><h2>Lừa đảo trực tuyến thường xuất hiện thế nào?</h2></div></div>
          <p className="handbook-lead">Lừa đảo có thể đến qua cuộc gọi, SMS, email, mạng xã hội, ứng dụng nhắn tin, website hoặc mã QR. Kẻ gian thường mượn danh tính đáng tin để dẫn bạn đến một yêu cầu nguy hiểm.</p>
          <InfoCards items={scamTypes} />
          <div className="handbook-tip"><strong>Ví dụ:</strong> Một tài khoản mang ảnh bạn thân nhắn “chuyển giúp ngay” hoặc “đọc hộ mã OTP”. Hãy gọi lại số điện thoại bạn đã lưu để xác nhận trước khi làm gì thêm.</div>
        </section>

        <section className="handbook-section" id="dau-hieu">
          <div className="handbook-section-heading"><span className="handbook-section-icon amber"><CircleAlert size={24} /></span><div><span className="eyebrow">02 · PHÁT HIỆN</span><h2>Bốn nhóm dấu hiệu cần kiểm tra</h2></div></div>
          <p className="handbook-lead">Một dấu hiệu riêng lẻ chưa đủ kết luận, nhưng càng nhiều dấu hiệu xuất hiện cùng lúc thì bạn càng cần dừng lại và xác minh.</p>
          <InfoCards items={signals} numbered />
          <div className="handbook-tip"><strong>Kiểm tra đường dẫn:</strong> Đọc toàn bộ tên miền trước khi đăng nhập hoặc thanh toán. Biểu tượng ổ khóa chỉ cho biết kết nối được mã hóa, không bảo đảm người sở hữu website là đáng tin.</div>
          <Link className="btn btn-secondary" href="/scan">Thử bộ quét 3 cờ đỏ <ArrowRight size={17} /></Link>
        </section>

        <section className="handbook-section" id="xu-ly">
          <div className="handbook-section-heading"><span className="handbook-section-icon red"><Siren size={24} /></span><div><span className="eyebrow">03 · XỬ LÝ</span><h2>Nghi ngờ hoặc đã gặp sự cố: làm gì trước?</h2></div></div>
          <p className="handbook-lead">Bạn vẫn có thể giảm thiệt hại bằng cách hành động sớm. Làm lần lượt những việc phù hợp với tình huống của mình.</p>
          <ol className="handbook-response">{response.map(([title, text], index) => <li key={title}><span>{index + 1}</span><div><h3>{title}</h3><p>{text}</p></div></li>)}</ol>
          <div className="notice warn">Nếu có nguy cơ bị đe dọa an toàn trực tiếp, hãy liên hệ ngay người thân tin cậy hoặc cơ quan chức năng. Chat trên website có thể không có Admin trực 24/7.</div>
        </section>

        <section className="handbook-section" id="phong-tranh">
          <div className="handbook-section-heading"><span className="handbook-section-icon"><LockKeyhole size={24} /></span><div><span className="eyebrow">04 · PHÒNG TRÁNH</span><h2>Những thói quen giúp bạn an toàn hơn</h2></div></div>
          <InfoCards items={prevention} />
          <div className="handbook-tip"><strong>Với cuộc gọi hoặc video nghi là deepfake:</strong> Đừng chỉ dựa vào khuôn mặt hoặc giọng nói. Hãy ngắt cuộc gọi, gọi lại số quen thuộc và hỏi một chi tiết chỉ người thật biết.</div>
        </section>

        <section className="handbook-section" id="tu-bao-ve">
          <div className="handbook-section-heading"><span className="handbook-section-icon green"><ShieldCheck size={24} /></span><div><span className="eyebrow">05 · TỰ BẢO VỆ</span><h2>Nhớ 3 nguyên tắc vàng và 6 điều không</h2></div></div>
          <h3 className="handbook-subtitle">3 nguyên tắc vàng</h3>
          <div className="handbook-rule-grid">{goldenRules.map(([title, text], index) => <article className="card handbook-rule" key={title}><span>{index + 1}</span><h3>{title}</h3><p>{text}</p></article>)}</div>
          <h3 className="handbook-subtitle">6 điều không làm</h3>
          <ol className="handbook-donts">{donts.map(item => <li key={item}>{item}</li>)}</ol>
        </section>

        <section className="handbook-section" id="tu-kiem-tra">
          <div className="handbook-section-heading"><span className="handbook-section-icon green"><CheckCircle2 size={24} /></span><div><span className="eyebrow">TỰ KIỂM TRA</span><h2>Bạn đã sẵn sàng chưa?</h2></div></div>
          <div className="card handbook-checklist">{checks.map((item, index) => <label key={item}><input type="checkbox" checked={done.includes(index)} onChange={() => setDone(current => current.includes(index) ? current.filter(value => value !== index) : [...current, index])} /><span>{item}</span></label>)}<div className="progress"><span style={{ width: `${done.length / checks.length * 100}%` }} /></div><p className="muted">Đã đánh dấu {done.length}/{checks.length} thói quen. Danh sách này chỉ được lưu khi bạn đang mở trang.</p></div>
        </section>

        <section className="handbook-help" id="can-giup"><div><span className="eyebrow">CẦN GIÚP ĐỠ?</span><h2>Bạn không phải xử lý một mình.</h2><p>Nếu đang gặp tình huống đáng ngờ, mở SOS để xem các bước cần làm hoặc gửi câu hỏi để được hỗ trợ.</p></div><div className="handbook-help-actions"><Link className="btn btn-danger" href="/sos"><Siren size={18} />Mở SOS</Link><Link className="btn btn-light" href="/clinic">Gửi câu hỏi <ArrowRight size={17} /></Link></div></section>
        <p className="guide-source-note">Nội dung được biên soạn và diễn giải từ tài liệu “Chiến dịch truyền thông phòng tránh lừa đảo trực tuyến”. Các ví dụ là tình huống minh họa để dễ áp dụng.</p>
      </div>
    </div>
  </main></PublicShell>;
}
