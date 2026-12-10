"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { PublicShell } from "@/components/public-shell";

type Ticket = {
  id: string;
  title: string;
  category: string;
  content: string;
  status: string;
  createdAt: string;
  messages: { id: string; body: string; createdAt: string }[];
};

const statusLabels: Record<string, string> = {
  PENDING: "Chờ tiếp nhận", IN_PROGRESS: "Đang xử lý", ANSWERED: "Đã trả lời", CLOSED: "Đã đóng",
};

export default function MailboxPage() {
  const [tickets, setTickets] = useState<Ticket[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/mailbox", { cache: "no-store" })
      .then(async response => {
        if (!response.ok) throw new Error("Không tải được hòm thư. Hãy đăng nhập lại.");
        return response.json();
      })
      .then(setTickets)
      .catch(error => setError(error.message));
  }, []);

  return <PublicShell><main>
    <div className="subhero"><div className="container">
      <h1>Hòm thư của bạn</h1>
      <p>Xem các câu hỏi bạn đã gửi và phản hồi từ Admin.</p>
    </div></div>
    <div className="container page" style={{ maxWidth: 850 }}>
      <Link className="btn btn-primary" href="/clinic">Gửi câu hỏi mới</Link>
      {error && <div className="notice bad" style={{ marginTop: 20 }}>{error}</div>}
      {!tickets && !error && <p>Đang tải hòm thư...</p>}
      {tickets?.length === 0 && <div className="notice" style={{ marginTop: 20 }}>Bạn chưa gửi câu hỏi nào.</div>}
      <div className="grid" style={{ marginTop: 20 }}>
        {tickets?.map(ticket => <article className="card card-pad" key={ticket.id}>
          <span className="pill">{statusLabels[ticket.status] ?? ticket.status}</span>
          <h2 style={{ fontSize: 24, margin: "14px 0 8px" }}>{ticket.title}</h2>
          <p className="muted">{ticket.category} · {new Date(ticket.createdAt).toLocaleString("vi-VN")}</p>
          <div className="sim-message">{ticket.content}</div>
          <h3>Phản hồi từ Admin</h3>
          {ticket.messages.length === 0
            ? <p className="muted">Chưa có phản hồi. Bạn có thể quay lại hòm thư sau.</p>
            : ticket.messages.map(message => <div className="notice good" key={message.id} style={{ marginTop: 10 }}>
                <p>{message.body}</p><small>{new Date(message.createdAt).toLocaleString("vi-VN")}</small>
              </div>)}
        </article>)}
      </div>
    </div>
  </main></PublicShell>;
}
