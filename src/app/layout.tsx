import "./globals.css";
import type { Metadata } from "next";
import { Toaster } from "sonner";
export const metadata: Metadata = { title: "Lá Chắn An Toàn Mạng | THPT A Duy Tiên", description: "Hệ sinh thái miễn dịch số cho học sinh lớp 10A4, THPT A Duy Tiên" };
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="vi"><body>{children}<Toaster richColors position="top-right"/></body></html>}
