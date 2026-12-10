"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Item = { id: string; title: string; category: string; urgency: string; risk: string; status: string; createdAt: string };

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

  useEffect(() => {
    setItems(null);
    fetch(`/api/admin/tickets?page=${page}&status=${status}`)
      .then(async response => {
        if (!response.ok) throw Error();
        return response.json();
      })
      .then(data => { setItems(data.items); setTotal(data.total); })
      .catch(() => setError("Không tải được phiếu"));
  }, [page, status]);

  return <div className="card card-pad">
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 20 }}>
      <strong>{total} phiếu</strong>
      <select className="input" style={{ maxWidth: 200 }} value={status} onChange={event => { setStatus(event.target.value); setPage(1); }}>
        <option value="">Tất cả trạng thái</option>
        {Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select>
    </div>
    {error && <div className="notice bad">{error}</div>}
    {!items && !error && "Đang tải..."}
    {items?.length === 0 && <div className="notice">Chưa có phiếu phù hợp.</div>}
    {!!items?.length && <div className="table-wrap"><table>
      <thead><tr><th>Tiêu đề</th><th>Nhóm</th><th>Rủi ro</th><th>Trạng thái</th><th>Gửi lúc</th><th></th></tr></thead>
      <tbody>{items.map(item => <tr key={item.id}>
        <td>{item.title}</td>
        <td>{item.category}</td>
        <td>{riskLabels[item.risk] ?? item.risk}</td>
        <td>{statusLabels[item.status] ?? item.status}</td>
        <td>{new Date(item.createdAt).toLocaleString("vi-VN")}</td>
        <td><Link href={`/admin/questions/${item.id}`} style={{ color: "#2563eb", fontWeight: 800 }}>Xử lý</Link></td>
      </tr>)}</tbody>
    </table></div>}
    <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 18 }}>
      <button className="btn btn-outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>Trước</button>
      <span style={{ alignSelf: "center" }}>Trang {page}</span>
      <button className="btn btn-outline" disabled={page * 20 >= total} onClick={() => setPage(page + 1)}>Sau</button>
    </div>
  </div>;
}
