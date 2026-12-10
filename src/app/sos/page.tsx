"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { PublicShell } from "@/components/public-shell";

const incidents = [
  { name: "Lộ mật khẩu / OTP", steps: ["Ngừng chia sẻ mã và thoát cuộc trò chuyện nghi vấn.", "Đổi mật khẩu qua ứng dụng chính thức và đăng xuất các phiên lạ."] },
  { name: "Đã chuyển tiền", steps: ["Dừng mọi khoản chuyển thêm.", "Gọi ngay ngân hàng qua số trên ứng dụng hoặc thẻ để được hỗ trợ."] },
  { name: "Nghi thiết bị nhiễm mã độc", steps: ["Ngắt kết nối mạng và không mở ứng dụng lạ.", "Dùng thiết bị an toàn để đổi mật khẩu quan trọng."] },
  { name: "Bị giả danh", steps: ["Không chuyển tiền hoặc cung cấp thông tin.", "Gọi lại qua số điện thoại đã biết để xác minh."] },
  { name: "Bị đe dọa trực tuyến", steps: ["Lưu bằng chứng và không làm theo yêu cầu.", "Báo người lớn tin cậy hoặc cơ quan chức năng khi có nguy cơ trực tiếp."] },
];
type Chat = { id: string; category: string; messages: { id: string; sender: string; body: string; createdAt: string }[] };

export default function SosPage() {
  const [selected, setSelected] = useState(0);
  const [chat, setChat] = useState<Chat | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    const response = await fetch("/api/sos", { cache: "no-store" });
    if (response.ok) setChat((await response.json()).chat);
  }, []);
  useEffect(() => {
    refresh().catch(() => {});
    const timer = setInterval(() => refresh().catch(() => {}), 3000);
    return () => clearInterval(timer);
  }, [refresh]);

  async function start() {
    setBusy(true);
    try {
      const response = await fetch("/api/sos", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "start", category: incidents[selected].name }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      await refresh();
    } catch (error) { toast.error(error instanceof Error ? error.message : "Không mở được chat"); }
    finally { setBusy(false); }
  }
  async function send(event: React.FormEvent) {
    event.preventDefault();
    if (!message.trim()) return;
    setBusy(true);
    try {
      const response = await fetch("/api/sos", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action: "message", body: message }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);
      setMessage("");
      await refresh();
    } catch (error) { toast.error(error instanceof Error ? error.message : "Không gửi được tin nhắn"); }
    finally { setBusy(false); }
  }

  return <PublicShell><main>
    <div className="subhero" style={{ background: "linear-gradient(120deg,#7f1d1d,#0f172a)" }}><div className="container">
      <span className="eyebrow" style={{ color: "#fecaca" }}>SOS · HỖ TRỢ TRỰC TUYẾN</span>
      <h1>Bình tĩnh. Chúng tôi ở đây để hỗ trợ.</h1>
      <p>Chọn sự cố, xem bước xử lý đầu tiên và nhắn trực tiếp cho Admin. Chat tự cập nhật sau vài giây.</p>
    </div></div>
    <div className="container page">
      <div className="notice bad" style={{ marginBottom: 22 }}>Nếu đang bị đe dọa an toàn trực tiếp, hãy liên hệ ngay người lớn tin cậy hoặc cơ quan chức năng. Chat có thể không có Admin trực 24/7.</div>
      <div className="grid grid-2" style={{ alignItems: "start" }}>
        <section className="card card-pad"><h2 style={{ fontSize: 25 }}>Bạn đang gặp vấn đề gì?</h2>
          <div className="grid">{incidents.map((incident, index) => <button type="button" className="btn btn-outline" key={incident.name} onClick={() => setSelected(index)} style={{ justifyContent: "flex-start", textAlign: "left", borderColor: selected === index ? "#2563eb" : undefined, background: selected === index ? "#eff6ff" : undefined }}>{incident.name}</button>)}</div>
          <h3>Việc nên làm ngay</h3><ol style={{ paddingLeft: 22, lineHeight: 1.7 }}>{incidents[selected].steps.map(step => <li key={step}>{step}</li>)}</ol>
        </section>
        <section className="card card-pad"><h2 style={{ fontSize: 25 }}>Chat với Admin</h2>
          {chat ? <><p className="muted">Chủ đề: {chat.category}</p><div className="sos-messages" aria-live="polite">
            {chat.messages.length === 0 && <p className="muted">Hãy gửi tin nhắn đầu tiên. Admin sẽ trả lời tại đây.</p>}
            {chat.messages.map(item => <div className={`sos-bubble ${item.sender === "ADMIN" ? "from-admin" : "from-user"}`} key={item.id}>
              <strong>{item.sender === "ADMIN" ? "Admin" : "Bạn"}</strong><p>{item.body}</p><small>{new Date(item.createdAt).toLocaleString("vi-VN")}</small>
            </div>)}
          </div><form onSubmit={send} className="sos-compose"><label className="field">Tin nhắn<textarea className="input" value={message} onChange={event => setMessage(event.target.value)} maxLength={2000} placeholder="Mô tả ngắn sự cố, không gửi OTP hay mật khẩu" /></label><button className="btn btn-primary" disabled={busy || !message.trim()}>Gửi tin nhắn</button></form></>
          : <><p>Chọn một mục bên trái, rồi mở cuộc trò chuyện. Khách chưa đăng nhập vẫn có thể chat trên thiết bị này.</p><button className="btn btn-primary" onClick={start} disabled={busy}>{busy ? "Đang mở..." : "Bắt đầu chat"}</button></>}
        </section>
      </div>
    </div>
  </main></PublicShell>;
}
