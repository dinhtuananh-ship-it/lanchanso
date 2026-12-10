import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { LearnerMenu } from "@/components/learner-menu";

const links = [["Luyện tập", "/training"], ["Phòng khám", "/clinic"], ["Hòm thư", "/mailbox"], ["Cẩm nang", "/handbook"], ["Quét 3 Cờ Đỏ", "/scan"]] as const;

export function SiteHeader() {
  return <header className="site-header">
    <div className="container header-inner">
      <Link className="brand" href="/">
        <span className="brand-mark"><ShieldCheck size={23} /></span>
        <span>LÁ CHẮN SỐ<small className="brand-subtitle">THPT A DUY TIÊN · 10A4</small></span>
      </Link>
      <nav className="nav" aria-label="Điều hướng chính">
        {links.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}
        <Link className="sos-link" href="/sos">SOS khẩn cấp</Link>
        <LearnerMenu />
      </nav>
      <div className="mobile-account"><LearnerMenu /></div>
    </div>
    <nav className="mobile-nav" aria-label="Điều hướng di động">
      {links.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}
      <Link className="mobile-sos" href="/sos">SOS</Link>
    </nav>
  </header>;
}
