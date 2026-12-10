"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { PublicShell } from "@/components/public-shell";

const categories = ["Lộ mật khẩu / OTP", "Đã chuyển tiền", "Nghi thiết bị nhiễm mã độc", "Bị giả danh", "Bị đe dọa trực tuyến"];
type Thread = { id: string; category: string; author: string; createdAt: string; messages: { id: string; sender: string; body: string; createdAt: string }[] };

export default function SosPage() {
  const [threads, setThreads] = useState<Thread[]>([]);
  const [category, setCategory] = useState(categories[0]);
  const [name, setName] = useState("");
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [newId, setNewId] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const response = await fetch("/api/sos", { cache: "no-store" });
    if (!response.ok) throw new Error("Không tải được câu hỏi SOS");
    setThreads(await response.json());
  }, []);
  useEffect(() => {
    refresh().catch(error => setError(error.message));
    const timer = setInterval(() => refresh().catch(() => {}), 3000);
    return () => clearInterval(timer);
  }, [refresh]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      const response = await fetch("/api/sos", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ category, guestName: name, body }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setBody("");
      setNewId(data.id);
      await refresh();
      toast.success("Đã đăng câu hỏi. Admin sẽ trả lời trong luồng này.");
    } catch (error) { toast.error(error instanceof Error ? error.message : "Không gửi được câu hỏi"); }
    finally { setBusy(false); }
  }

  return <PublicShell><main>
    <div className="subhero" style={{ background: "linear-gradient(120deg,#7f1d1d,#0f172a)" }}><div className="container">
      <span className="eyebrow" style={{ color: "#fecaca" }}>SOS · HỎI ĐÁP CỘNG ĐỒNG</span>
      <h1>Hỏi nhanh. Cùng xem cách xử lý.</h1>
      <p>Đặt câu hỏi về sự cố an toàn mạng. Admin trả lời ngay bên dưới từng câu hỏi.</p>
    </div></div>
    <div className="container page">
      <div className="notice bad" style={{ marginBottom: 20 }}>Nếu bị đe dọa trực tiếp hoặc vừa chuyển tiền, hãy liên hệ ngay người lớn tin cậy, ngân hàng hoặc cơ quan chức năng. Admin có thể không trực 24/7.</div>
      <div className="grid grid-2" style={{ alignItems: "start" }}>
        <section className="card card-pad"><h2 style={{ fontSize: 25 }}>Đặt câu hỏi SOS</h2>
          <p className="muted">Tên hiển thị và câu hỏi của bạn sẽ được mọi người xem. Không nhập tên thật nếu muốn giữ riêng tư; không gửi OTP, mật khẩu hay thông tin tài chính.</p>
          <form onSubmit={submit}>
            <label className="field">Loại sự cố<select className="input" value={category} onChange={event => setCategory(event.target.value)}>{categories.map(value => <option key={value}>{value}</option>)}</select></label>
            <label className="field">Tên hiển thị<input className="input" value={name} onChange={event => setName(event.target.value)} required minLength={2} maxLength={50} placeholder="Ví dụ: Bạn học 10A4" /></label>
            <label className="field">Câu hỏi<textarea className="input" value={body} onChange={event => setBody(event.target.value)} required minLength={5} maxLength={2000} placeholder="Mô tả ngắn sự cố và điều bạn cần hỏi" /></label>
            <button className="btn btn-primary" disabled={busy}>{busy ? "Đang gửi..." : "Đăng câu hỏi"}</button>
          </form>
        </section>
        <section><h2 style={{ fontSize: 25, marginTop: 0 }}>Câu hỏi cộng đồng</h2>
          <p className="muted">Danh sách tự cập nhật sau vài giây. Mỗi câu trả lời của Admin nằm đúng dưới câu hỏi tương ứng.</p>
          {error && <div className="notice bad">{error}</div>}
          {!error && threads.length === 0 && <div className="notice">Chưa có câu hỏi nào. Hãy là người đầu tiên đặt câu hỏi.</div>}
          <div className="grid">{threads.map(thread => <article className="card card-pad" key={thread.id} style={{ borderColor: thread.id === newId ? "#2563eb" : undefined }}>
            <span className="pill">{thread.category}</span>
            <p className="muted" style={{ fontSize: 13 }}>{thread.author} · {new Date(thread.createdAt).toLocaleString("vi-VN")}</p>
            <p style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{thread.messages.find(item => item.sender === "GUEST")?.body}</p>
            <h3>Phản hồi của Admin</h3>
            {thread.messages.filter(item => item.sender === "ADMIN").length === 0
              ? <p className="muted">Chưa có phản hồi.</p>
              : thread.messages.filter(item => item.sender === "ADMIN").map(item => <div className="notice good" key={item.id} style={{ marginTop: 10 }}>
                  <p style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{item.body}</p><small>{new Date(item.createdAt).toLocaleString("vi-VN")}</small>
                </div>)}
          </article>)}</div>
        </section>
      </div>
    </div>
  </main></PublicShell>;
}
