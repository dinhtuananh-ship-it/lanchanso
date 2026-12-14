"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

type Item = { id: string; category: string; name: string; updatedAt: string; unread: boolean; lastMessage: { body: string } | null };
type Chat = { id: string; category: string; guestName: string | null; learner: { name: string } | null; messages: { id: string; sender: string; body: string; createdAt: string }[] };

export function SosInbox() {
  const [items, setItems] = useState<Item[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [chat, setChat] = useState<Chat | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const activeIdRef = useRef<string | null>(null);

  const refresh = useCallback(async () => {
    const response = await fetch("/api/admin/sos", { cache: "no-store" });
    if (response.ok) setItems(await response.json());
  }, []);
  const open = useCallback(async (id: string) => {
    const response = await fetch(`/api/admin/sos/${id}`, { cache: "no-store" });
    if (response.ok) {
      const result = await response.json();
      if (activeIdRef.current === id) setChat(result);
    }
  }, []);
  useEffect(() => {
    let inFlight = false;
    async function poll() {
      if (document.visibilityState !== "visible" || inFlight) return;
      inFlight = true;
      try { await Promise.all([refresh(), activeId ? open(activeId) : Promise.resolve()]); }
      catch { /* Keep the last successful chat while the connection recovers. */ }
      finally { inFlight = false; }
    }
    void poll();
    const timer = window.setInterval(() => void poll(), 3000);
    document.addEventListener("visibilitychange", poll);
    return () => { window.clearInterval(timer); document.removeEventListener("visibilitychange", poll); };
  }, [activeId, open, refresh]);

  async function send(event: React.FormEvent) {
    event.preventDefault();
    if (!activeId || chat?.id !== activeId || !message.trim()) return;
    setBusy(true);
    try {
      const response = await fetch(`/api/admin/sos/${activeId}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ body: message }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setMessage("");
      await open(activeId);
      await refresh();
    } catch (error) { toast.error(error instanceof Error ? error.message : "Không gửi được phản hồi"); }
    finally { setBusy(false); }
  }

  return <div className="grid grid-2" style={{ alignItems: "start" }}>
    <section className="card card-pad"><h2 style={{ fontSize: 24 }}>Cuộc trò chuyện {items.filter(item => item.unread).length > 0 && <span className="pill">{items.filter(item => item.unread).length} mới</span>}</h2>
      {items.length === 0 && <p className="muted">Chưa có tin nhắn SOS.</p>}
      <div className="grid">{items.map(item => <button type="button" key={item.id} className="sos-inbox-item" onClick={() => { activeIdRef.current = item.id; setChat(null); setMessage(""); setActiveId(item.id); open(item.id).catch(() => {}); }}>
        <strong>{item.unread && <span className="sos-unread-dot" />} {item.category}</strong>
        <span>{item.name} · {new Date(item.updatedAt).toLocaleString("vi-VN")}</span>
        <small>{item.lastMessage?.body ?? "Chưa có tin nhắn"}</small>
      </button>)}</div>
    </section>
    <section className="card card-pad"><h2 style={{ fontSize: 24 }}>Trả lời theo câu hỏi</h2>
      {chat && chat.id === activeId ? <><p className="muted">Trả lời câu hỏi của {chat.guestName ?? chat.learner?.name ?? "Khách vãng lai"} · {chat.category}</p>
        <div className="sos-messages">{chat.messages.map(item => <div key={item.id} className={`sos-bubble ${item.sender === "ADMIN" ? "from-user" : "from-admin"}`}>
          <strong>{item.sender === "ADMIN" ? "Bạn" : "Khách"}</strong><p>{item.body}</p><small>{new Date(item.createdAt).toLocaleString("vi-VN")}</small>
        </div>)}</div>
        <form onSubmit={send} className="sos-compose"><label className="field">Phản hồi<textarea className="input" value={message} onChange={event => setMessage(event.target.value)} maxLength={2000} placeholder="Nhập hướng dẫn cho người cần hỗ trợ" /></label><button className="btn btn-primary" disabled={busy || !message.trim()}>Gửi phản hồi</button></form>
      </> : <p className="muted">Chọn một cuộc trò chuyện để xem và trả lời.</p>}
    </section>
  </div>;
}
