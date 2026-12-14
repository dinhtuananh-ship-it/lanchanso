"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";

type Item = { id: string; category: string; name: string; updatedAt: string; unread: boolean; lastMessage: { body: string } | null };
type Chat = { id: string; category: string; guestName: string | null; learner: { name: string } | null; messages: { id: string; sender: string; body: string; createdAt: string }[] };
type ChatPage = { items: Item[]; total: number; page: number; pageSize: number };

export function SosInbox() {
  const [items, setItems] = useState<Item[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [chat, setChat] = useState<Chat | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [bulkDeleting, setBulkDeleting] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const activeIdRef = useRef<string | null>(null);
  const deletedIds = useRef(new Set<string>());

  const refresh = useCallback(async (signal?: AbortSignal) => {
    const response = await fetch(`/api/admin/sos?page=${page}`, { cache: "no-store", signal });
    if (!response.ok) throw new Error(response.status === 401 ? "Phiên quản trị đã hết hạn. Hãy đăng nhập lại." : "Không tải được danh sách SOS.");
    const result: ChatPage = await response.json();
    if (signal?.aborted) return;
    if (result.items.length === 0 && page > 1) {
      setItems([]);
      setLoading(true);
      setPage(Math.max(1, Math.ceil(result.total / result.pageSize)));
      return;
    }
    const visibleItems = result.items.filter(item => !deletedIds.current.has(item.id));
    setItems(visibleItems);
    setSelectedIds(previous => new Set([...previous].filter(id => visibleItems.some(item => item.id === id))));
    setTotal(result.total);
    setPageSize(result.pageSize);
    setLoading(false);
    setError("");
  }, [page]);
  const open = useCallback(async (id: string) => {
    const response = await fetch(`/api/admin/sos/${id}`, { cache: "no-store" });
    if (response.ok) {
      const result: Chat = await response.json();
      if (activeIdRef.current === id && !deletedIds.current.has(id)) setChat(result);
    }
  }, []);
  useEffect(() => {
    let inFlight = false;
    const controller = new AbortController();
    async function poll() {
      if (document.visibilityState !== "visible" || inFlight) return;
      inFlight = true;
      try { await Promise.all([refresh(controller.signal), activeId ? open(activeId) : Promise.resolve()]); }
      catch (cause) {
        if (!controller.signal.aborted) {
          setError(cause instanceof Error ? cause.message : "Không tải được danh sách SOS.");
          setLoading(false);
        }
      }
      finally { inFlight = false; }
    }
    void poll();
    const timer = window.setInterval(() => void poll(), 3000);
    document.addEventListener("visibilitychange", poll);
    return () => { controller.abort(); window.clearInterval(timer); document.removeEventListener("visibilitychange", poll); };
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

  async function remove(item: Item) {
    if (!confirm(`Xóa toàn bộ cuộc trò chuyện của ${item.name}? Các tin nhắn trong cuộc trò chuyện sẽ bị xóa và không thể khôi phục.`)) return;
    setDeletingId(item.id);
    try {
      const response = await fetch(`/api/admin/sos/${item.id}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Không xóa được cuộc trò chuyện");
      deletedIds.current.add(item.id);
      setItems(previous => previous.filter(chat => chat.id !== item.id));
      setSelectedIds(previous => { const next = new Set(previous); next.delete(item.id); return next; });
      setTotal(previous => Math.max(0, previous - 1));
      if (activeIdRef.current === item.id) {
        activeIdRef.current = null;
        setActiveId(null);
        setChat(null);
        setMessage("");
      }
      toast.success("Đã xóa cuộc trò chuyện");
      if (items.length === 1 && page > 1) changePage(page - 1);
      else await refresh();
    } catch (error) { toast.error(error instanceof Error ? error.message : "Không xóa được cuộc trò chuyện"); }
    finally { setDeletingId(null); }
  }

  function toggleSelected(id: string) {
    setSelectedIds(previous => {
      const next = new Set(previous);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  async function removeSelected() {
    const ids = items.filter(item => selectedIds.has(item.id)).map(item => item.id);
    if (!ids.length) return;
    if (!confirm(`Xóa vĩnh viễn ${ids.length} cuộc trò chuyện đã chọn cùng toàn bộ tin nhắn bên trong? Thao tác này không thể hoàn tác.`)) return;
    setBulkDeleting(true);
    try {
      const response = await fetch("/api/admin/sos", { method: "DELETE", headers: { "content-type": "application/json" }, body: JSON.stringify({ ids }) });
      const data: { deleted?: number; error?: string } = await response.json();
      if (!response.ok) throw new Error(data.error || "Không xóa được các cuộc trò chuyện");
      for (const id of ids) deletedIds.current.add(id);
      setItems(previous => previous.filter(item => !selectedIds.has(item.id)));
      setSelectedIds(new Set());
      setTotal(previous => Math.max(0, previous - (data.deleted ?? 0)));
      if (activeIdRef.current && ids.includes(activeIdRef.current)) {
        activeIdRef.current = null;
        setActiveId(null);
        setChat(null);
        setMessage("");
      }
      toast.success(`Đã xóa ${data.deleted ?? 0} cuộc trò chuyện`);
      if (items.length === ids.length && page > 1) changePage(page - 1);
      else await refresh();
    } catch (error) { toast.error(error instanceof Error ? error.message : "Không xóa được các cuộc trò chuyện"); }
    finally { setBulkDeleting(false); }
  }

  function changePage(nextPage: number) {
    setItems([]);
    setSelectedIds(new Set());
    setLoading(true);
    setError("");
    setPage(nextPage);
  }

  const unreadCount = items.filter(item => item.unread).length;
  const allSelected = items.length > 0 && items.every(item => selectedIds.has(item.id));
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  return <div className="grid grid-2" style={{ alignItems: "start" }}>
    <section className="card card-pad"><h2 style={{ fontSize: 24 }}>Cuộc trò chuyện {unreadCount > 0 && <span className="pill">{unreadCount} mới</span>}</h2>
      {loading && <p className="muted" role="status">Đang tải cuộc trò chuyện...</p>}
      {error && <div className="notice bad" role="alert">{error} <button type="button" className="btn btn-outline" onClick={() => void refresh().catch(() => {})}>Thử lại</button></div>}
      {!loading && !error && items.length === 0 && <p className="muted">Chưa có tin nhắn SOS.</p>}
      {items.length > 0 && <div className="sos-bulk-toolbar">
        <label><input type="checkbox" checked={allSelected} disabled={bulkDeleting || deletingId !== null} onChange={() => setSelectedIds(allSelected ? new Set() : new Set(items.map(item => item.id)))} /> Chọn tất cả trang này</label>
        <button type="button" className="btn btn-danger" disabled={selectedIds.size === 0 || bulkDeleting || deletingId !== null} onClick={() => void removeSelected()}>{bulkDeleting ? "Đang xóa..." : `Xóa đã chọn (${selectedIds.size})`}</button>
      </div>}
      <div className="grid">{items.map(item => <div key={item.id} className="sos-inbox-row">
        <input type="checkbox" className="sos-select-checkbox" aria-label={`Chọn cuộc trò chuyện của ${item.name}`} checked={selectedIds.has(item.id)} disabled={bulkDeleting || deletingId !== null} onChange={() => toggleSelected(item.id)} />
        <button type="button" className="sos-inbox-item" onClick={() => { activeIdRef.current = item.id; setChat(null); setMessage(""); setActiveId(item.id); open(item.id).catch(() => {}); }}>
          <strong>{item.unread && <span className="sos-unread-dot" />} {item.category}</strong>
          <span>{item.name} · {new Date(item.updatedAt).toLocaleString("vi-VN")}</span>
          <small>{item.lastMessage?.body ?? "Chưa có tin nhắn"}</small>
        </button>
        <button type="button" className="sos-delete-button" aria-label={`Xóa cuộc trò chuyện của ${item.name}`} title="Xóa cuộc trò chuyện" disabled={deletingId !== null || bulkDeleting} onClick={() => void remove(item)}><Trash2 size={18} aria-hidden="true" /></button>
      </div>)}</div>
      {total > pageSize && <nav className="admin-users-pagination" aria-label="Phân trang tin nhắn SOS">
        <button type="button" className="btn btn-outline" disabled={page <= 1 || loading || bulkDeleting} onClick={() => changePage(page - 1)}>Trang trước</button>
        <span>Trang {page}/{totalPages} · {total} cuộc trò chuyện</span>
        <button type="button" className="btn btn-outline" disabled={page >= totalPages || loading || bulkDeleting} onClick={() => changePage(page + 1)}>Trang sau</button>
      </nav>}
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
