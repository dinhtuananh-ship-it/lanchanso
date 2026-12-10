import Link from "next/link";
import { ArrowUpRight, BookOpen, SearchCheck } from "lucide-react";
import { PublicShell } from "@/components/public-shell";

export default function NotebookPage() {
  return <PublicShell><main>
    <div className="subhero"><div className="container">
      <span className="eyebrow" style={{ color: "#67e8f9" }}>SỔ TAY AN TOÀN MẠNG</span>
      <h1>Sổ tay</h1>
      <p>Đọc hướng dẫn an toàn mạng hoặc tra cứu câu hỏi đã gửi bằng mã phiếu.</p>
    </div></div>
    <div className="container page grid grid-2">
      <Link href="/clinic/track" className="card card-pad notebook-card">
        <span className="topic-icon"><SearchCheck /></span>
        <h2>Tra cứu phiếu</h2>
        <p>Nhập mã đã nhận khi gửi câu hỏi với tư cách khách vãng lai để xem trạng thái và phản hồi của Admin.</p>
        <span className="notebook-card-action">Mở tra cứu <ArrowUpRight size={18} /></span>
      </Link>
      <Link href="/handbook" className="card card-pad notebook-card">
        <span className="topic-icon"><BookOpen /></span>
        <h2>Cẩm nang</h2>
        <p>Đọc các dấu hiệu lừa đảo và những bước cần làm để bảo vệ tài khoản, thông tin và giao dịch.</p>
        <span className="notebook-card-action">Đọc cẩm nang <ArrowUpRight size={18} /></span>
      </Link>
    </div>
  </main></PublicShell>;
}
