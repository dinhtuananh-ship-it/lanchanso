"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";

type Item = { id: string; title: string; category: string; urgency: string; risk: string; status: string; createdAt: string };
type TicketPage = { items: Item[]; total: number; page: number };

const riskLabels: Record<string, string> = { LOW: "Thấp", MEDIUM: "Trung bình", HIGH: "Cao" };
const statusLabels: Record<string, string> = {
  PENDING: "Chờ tiếp nhận",
  IN_PROGRESS: "Đang xử lý",
  ANSWERED: "Đã trả lời",
  CLOSED: "Đã đóng",
};

export function QuestionsClient() {
  const [items, setItems] = useState<Item[] | null>(null);
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setItems(null);
    setError("");
    const params = new URLSearchParams({ page: String(page), status });
    fetch(`/api/admin/tickets?${params}`, { cache: "no-store", signal: controller.signal })
      .then(async response => {
        if (!response.ok) throw new Error("Không tải được phiếu");
        return response.json() as Promise<TicketPage>;
      })
      .then(data => {
        if (controller.signal.aborted) return;
        if (data.items.length === 0 && page > 1) { setPage(Math.max(1, Math.ceil(data.total / 20))); return; }
        setItems(data.items);
        setTotal(data.total);
      })
      .catch(cause => { if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : "Không tải được phiếu"); });
    return () => controller.abort();
  }, [page, status, reload]);

  async function remove(item: Item) {
    if (!window.confirm(`Xóa vĩnh viễn phiếu “${item.title}”? Toàn bộ phản hồi, lịch sử và ảnh đính kèm cũng sẽ bị xóa; mã tra cứu sẽ không dùng được nữa. Thao tác này không thể hoàn tác.`)) return;
    setBusyId(item.id);
    try {
      const response = await fetch(`/api/admin/tickets/${item.id}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Không xóa được phiếu");
      setItems(current => current?.filter(ticket => ticket.id !== item.id) ?? null);
      setTotal(current => Math.max(0, current - 1));
      toast.success("Đã xóa phiếu");
      if (items?.length === 1 && page > 1) setPage(current => current - 1);
      else setReload(current => current + 1);
    } catch (cause) { toast.error(cause instanceof Error ? cause.message : "Không xóa được phiếu"); }
    finally { setBusyId(null); }
  }

  const totalPages = Math.max(1, Math.ceil(total / 20));
  return <div className="card card-pad">
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 20 }}>
      <strong>{total} phiếu</strong>
      <select className="input" style={{ maxWidth: 200 }} value={status} onChange={event => { setStatus(event.target.value); setPage(1); }}>
        <option value="">Tất cả trạng thái</option>
        {Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select>
    </div>
    {error && <div className="notice bad" role="alert">{error} <button type="button" className="btn btn-outline" onClick={() => setReload(current => current + 1)}>Thử lại</button></div>}
    {!items && !error && <p role="status">Đang tải phiếu...</p>}
    {items?.length === 0 && <div className="notice">Chưa có phiếu phù hợp.</div>}
    {!!items?.length && <div className="table-wrap"><table>
      <thead><tr><th>Tiêu đề</th><th>Nhóm</th><th>Rủi ro</th><th>Trạng thái</th><th>Gửi lúc</th><th>Thao tác</th></tr></thead>
      <tbody>{items.map(item => <tr key={item.id}>
        <td>{item.title}</td>
        <td>{item.category}</td>
        <td>{riskLabels[item.risk] ?? item.risk}</td>
        <td>{statusLabels[item.status] ?? item.status}</td>
        <td>{new Date(item.createdAt).toLocaleString("vi-VN")}</td>
        <td><div className="admin-users-actions">
          <Link className="btn btn-secondary" href={`/admin/questions/${item.id}`}>Xử lý</Link>
          <button type="button" className="btn btn-danger" disabled={busyId !== null} onClick={() => void remove(item)}>{busyId === item.id ? "Đang xóa..." : "Xóa"}</button>
        </div></td>
      </tr>)}</tbody>
    </table></div>}
    <nav className="admin-users-pagination" aria-label="Phân trang phiếu ẩn danh">
      <button type="button" className="btn btn-outline" disabled={page <= 1 || items === null} onClick={() => setPage(page - 1)}>Trước</button>
      <span>Trang {page}/{totalPages}</span>
      <button type="button" className="btn btn-outline" disabled={page >= totalPages || items === null} onClick={() => setPage(page + 1)}>Sau</button>
    </nav>
  </div>;
}
