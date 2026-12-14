"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { PublicShell } from "@/components/public-shell";

const categories = ["Lộ mật khẩu / OTP", "Đã chuyển tiền", "Nghi thiết bị nhiễm mã độc", "Bị giả danh", "Bị đe dọa trực tuyến"];
type Thread = { id: string; category: string; author: string; isOwn: boolean; createdAt: string; messages: { id: string; sender: string; body: string; createdAt: string }[] };

export default function SosPage() {
  const [threads, setThreads] = useState<Thread[]>([]);
  const [category, setCategory] = useState(categories[0]);
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [newId, setNewId] = useState<string | null>(null);
  const feedRef = useRef<HTMLDivElement>(null);
  const feedEtag = useRef<string | null>(null);

  const refresh = useCallback(async () => {
    const response = await fetch("/api/sos", { cache: "no-store", headers: feedEtag.current ? { "If-None-Match": feedEtag.current } : {} });
    if (response.status === 304) return;
    if (!response.ok) throw new Error("Không tải được chat cộng đồng");
    feedEtag.current = response.headers.get("etag");
    setThreads(await response.json());
    setError("");
  }, []);
  useEffect(() => {
    let inFlight = false;
    let firstLoad = true;
    async function poll() {
      if (document.visibilityState !== "visible" || inFlight) return;
      inFlight = true;
      try { await refresh(); }
      catch (cause) { if (firstLoad) setError(cause instanceof Error ? cause.message : "Không tải được chat cộng đồng"); }
      finally { firstLoad = false; inFlight = false; }
    }
    void poll();
    const timer = window.setInterval(() => void poll(), 5000);
    document.addEventListener("visibilitychange", poll);
    return () => { window.clearInterval(timer); document.removeEventListener("visibilitychange", poll); };
  }, [refresh]);

  const feed = useMemo(() => threads.flatMap(thread => thread.messages.map(message => ({
    ...message, threadId: thread.id, category: thread.category, author: thread.author, isOwn: thread.isOwn,
  }))).sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()), [threads]);
  useEffect(() => { if (feedRef.current) feedRef.current.scrollTop = feedRef.current.scrollHeight; }, [feed.length]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      const response = await fetch("/api/sos", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ category, body }) });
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
      <span className="eyebrow" style={{ color: "#fecaca" }}>SOS · CHAT CỘNG ĐỒNG</span>
      <h1>Cùng hỏi, cùng học cách xử lý.</h1>
      <p>Khách được hiển thị là Khách kèm số; thành viên đăng nhập hiển thị tên tài khoản. Admin trả lời ngay trong luồng chat này.</p>
    </div></div>
    <div className="container page" style={{ maxWidth: 900 }}>
      <div className="notice bad" style={{ marginBottom: 20 }}>Chat này công khai. Không gửi OTP, mật khẩu hoặc thông tin tài chính. Nếu đang gặp nguy hiểm trực tiếp, hãy liên hệ ngay người lớn tin cậy, ngân hàng hoặc cơ quan chức năng.</div>
      <section className="card sos-community">
        <div className="sos-community-heading"><strong>● Chat cộng đồng</strong><span>Tự cập nhật sau vài giây</span></div>
        <div className="sos-community-feed" aria-live="polite" ref={feedRef}>
          {error && <div className="notice bad">{error}</div>}
          {!error && feed.length === 0 && <div className="notice">Chưa có tin nhắn nào. Hãy đặt câu hỏi đầu tiên.</div>}
          {feed.map(item => <div key={item.id} className={`sos-community-message ${item.sender !== "ADMIN" && item.isOwn ? "is-own" : ""} ${item.threadId === newId ? "is-new" : ""}`}>
            <div className="sos-community-meta"><strong>{item.sender === "ADMIN" ? `Admin trả lời ${item.author}` : item.author}</strong><time>{new Date(item.createdAt).toLocaleString("vi-VN")}</time></div>
            {item.sender !== "ADMIN" && <small className="sos-community-category">{item.category}</small>}
            <p>{item.body}</p>
          </div>)}
        </div>
        <form onSubmit={submit} className="sos-community-compose">
          <strong>Đặt câu hỏi của bạn</strong>
          <label className="field">Loại sự cố<select className="input" value={category} onChange={event => setCategory(event.target.value)}>{categories.map(value => <option key={value}>{value}</option>)}</select></label>
          <label className="field">Nội dung<textarea className="input" value={body} onChange={event => setBody(event.target.value)} required minLength={5} maxLength={2000} placeholder="Mô tả ngắn sự cố, không gửi mã bí mật" /></label>
          <button className="btn btn-primary" disabled={busy}>{busy ? "Đang gửi..." : "Gửi vào chat"}</button>
        </form>
      </section>
    </div>
  </main></PublicShell>;
}
