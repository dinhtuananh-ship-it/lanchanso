"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

type Learner = {
  id: string;
  name: string;
  email: string;
  active: boolean;
  createdAt: string;
  sessions: number;
  answers: number;
  correct: number;
  accuracy: number;
  xp: number;
};
type UserPage = { items: Learner[]; total: number; page: number; pageSize: number };

export function UsersClient() {
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<UserPage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setPage(1);
      setQuery(search.trim());
    }, 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({ page: String(page) });
    if (query) params.set("q", query);
    setLoading(true);
    setError("");
    fetch(`/api/admin/users?${params}`, { cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error(response.status === 403 ? "Phiên quản trị đã hết hạn. Hãy đăng nhập lại." : "Không tải được danh sách người dùng.");
        return response.json() as Promise<UserPage>;
      })
      .then((data) => {
        if (!Array.isArray(data.items)) throw new Error("Dữ liệu người dùng không hợp lệ.");
        setResult(data);
      })
      .catch((cause) => {
        if (cause instanceof Error && cause.name === "AbortError") return;
        setError(cause instanceof Error ? cause.message : "Không tải được danh sách người dùng.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [page, query, retry]);

  async function toggle(user: Learner) {
    setBusyId(user.id);
    try {
      const response = await fetch(`/api/admin/users/${user.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ active: !user.active }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Không cập nhật được tài khoản.");
      setResult((current) => current && {
        ...current,
        items: current.items.map((item) => item.id === user.id ? { ...item, active: data.active } : item),
      });
      toast.success(user.active ? "Đã khóa tài khoản" : "Đã mở khóa tài khoản");
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Không cập nhật được tài khoản.");
    } finally {
      setBusyId(null);
    }
  }

  async function remove(user: Learner) {
    if (user.active) return;
    if (!window.confirm(`Xóa vĩnh viễn tài khoản “${user.name}” (${user.email})? Lịch sử luyện tập, phiếu và chat đã gửi sẽ được giữ nhưng không còn gắn với tài khoản. Thao tác này không thể hoàn tác.`)) return;
    setBusyId(user.id);
    try {
      const response = await fetch(`/api/admin/users/${user.id}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Không xóa được tài khoản.");
      setResult((current) => current && {
        ...current,
        total: Math.max(0, current.total - 1),
        items: current.items.filter((item) => item.id !== user.id),
      });
      toast.success("Đã xóa tài khoản");
      if (result?.items.length === 1 && page > 1) setPage((value) => value - 1);
      else setRetry((value) => value + 1);
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Không xóa được tài khoản.");
    } finally {
      setBusyId(null);
    }
  }

  const totalPages = result ? Math.max(1, Math.ceil(result.total / result.pageSize)) : 1;
  return <div className="card card-pad">
    <p className="muted">Mật khẩu không hiển thị trong danh sách này. Khi khóa, người dùng bị đăng xuất và không thể luyện tập bằng phiên hiện tại.</p>
    <div className="admin-users-toolbar">
      <label htmlFor="user-search">Tìm người dùng</label>
      <input id="user-search" className="input" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Họ tên hoặc email" autoComplete="off" />
      <span className="muted">{result ? `${result.total} người dùng` : "Đang tải..."}</span>
    </div>

    {error && <div className="notice bad" role="alert">{error} <button type="button" className="btn btn-outline" onClick={() => setRetry((value) => value + 1)}>Thử lại</button></div>}
    {loading && <p role="status">Đang tải danh sách...</p>}
    {!loading && !error && result?.items.length === 0 && <div className="notice">{query ? "Không tìm thấy người dùng phù hợp." : "Chưa có tài khoản học sinh."}</div>}
    {!loading && !error && result && result.items.length > 0 && <>
      <div className="table-wrap"><table><thead><tr><th>Họ và tên</th><th>Email</th><th>Ngày đăng ký</th><th>Phiên học</th><th>Câu trả lời</th><th>Đúng</th><th>XP</th><th>Trạng thái</th><th>Thao tác</th></tr></thead><tbody>
        {result.items.map((user) => <tr key={user.id}>
          <td>{user.name}</td><td>{user.email}</td><td>{new Date(user.createdAt).toLocaleDateString("vi-VN")}</td>
          <td>{user.sessions}</td><td>{user.answers}</td><td>{user.accuracy}%</td><td>{user.xp}</td>
          <td>{user.active ? "Đang hoạt động" : "Đã khóa"}</td>
          <td><div className="admin-users-actions"><button type="button" className={`btn ${user.active ? "btn-danger" : "btn-secondary"}`} disabled={busyId === user.id} onClick={() => toggle(user)}>{busyId === user.id ? "Đang lưu..." : user.active ? "Khóa" : "Mở khóa"}</button>
            {!user.active && <button type="button" className="btn btn-danger" disabled={busyId === user.id} onClick={() => remove(user)}>Xóa</button>}
          </div></td>
        </tr>)}
      </tbody></table></div>
      <nav className="admin-users-pagination" aria-label="Phân trang người dùng">
        <button type="button" className="btn btn-outline" disabled={page <= 1} onClick={() => setPage((value) => value - 1)}>Trang trước</button>
        <span>Trang {result.page}/{totalPages}</span>
        <button type="button" className="btn btn-outline" disabled={page >= totalPages} onClick={() => setPage((value) => value + 1)}>Trang sau</button>
      </nav>
    </>}
  </div>;
}
