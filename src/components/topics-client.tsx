"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

type Topic = { id: string; slug: string; title: string; description: string; badgeName: string; published: boolean; sortOrder: number; _count: { scenarios: number } };
type TopicForm = { title: string; description: string; badgeName: string; published: boolean };
const emptyForm = (): TopicForm => ({ title: "", description: "", badgeName: "", published: false });

export function TopicsClient() {
  const [items, setItems] = useState<Topic[] | null>(null);
  const [editing, setEditing] = useState<Topic | null>(null);
  const [form, setForm] = useState<TopicForm>(emptyForm());
  const load = useCallback(() => fetch("/api/admin/topics").then((response) => response.json()).then(setItems), []);
  useEffect(() => { load(); }, [load]);

  function edit(topic: Topic) {
    setEditing(topic);
    setForm({ title: topic.title, description: topic.description, badgeName: topic.badgeName, published: topic.published });
  }
  function reset() { setEditing(null); setForm(emptyForm()); }
  async function save(event: React.FormEvent) {
    event.preventDefault();
    const response = await fetch(editing ? `/api/admin/topics/${editing.id}` : "/api/admin/topics", {
      method: editing ? "PATCH" : "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(form),
    });
    const data = await response.json();
    if (!response.ok) { toast.error(data.error ?? "Không lưu được chuyên đề"); return; }
    toast.success(editing ? "Đã cập nhật chuyên đề" : "Đã tạo chuyên đề");
    reset(); load();
  }
  async function archive(topic: Topic) {
    if (!confirm(`Lưu trữ chuyên đề “${topic.title}”?`)) return;
    const response = await fetch(`/api/admin/topics/${topic.id}`, { method: "DELETE" });
    if (response.ok) { toast.success("Đã lưu trữ chuyên đề"); load(); }
    else toast.error("Không lưu trữ được chuyên đề");
  }

  return <div className="grid grid-2" style={{ alignItems: "start" }}>
    <div className="card card-pad"><h3>{editing ? "Sửa chuyên đề" : "Tạo chuyên đề"}</h3>
      <form onSubmit={save}>
        <label className="field">Tên chuyên đề<input className="input" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} required minLength={3}/></label>
        <label className="field">Mô tả<textarea className="input" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} required minLength={5}/></label>
        <label className="field">Tên huy hiệu<input className="input" value={form.badgeName} onChange={(event) => setForm({ ...form, badgeName: event.target.value })} required/></label>
        <label style={{ display: "flex", gap: 9, marginBottom: 17 }}><input type="checkbox" checked={form.published} onChange={(event) => setForm({ ...form, published: event.target.checked })}/>Xuất bản</label>
        <button className="btn btn-primary">{editing ? "Lưu thay đổi" : "Lưu chuyên đề"}</button>
        {editing && <button type="button" className="btn btn-outline" onClick={reset} style={{ marginLeft: 8 }}>Hủy sửa</button>}
      </form>
    </div>
    <div className="card card-pad"><h3>Danh sách chuyên đề</h3>
      {!items && "Đang tải..."}{items?.length === 0 && "Chưa có chuyên đề."}
      {items?.map((topic) => <div key={topic.id} style={{ padding: "15px 0", borderBottom: "1px solid #e2e8f0" }}>
        <strong>{topic.title}</strong><p className="muted" style={{ fontSize: 13 }}>{topic._count.scenarios} câu hỏi · {topic.published ? "Đang xuất bản" : "Bản nháp"}</p>
        <button className="btn btn-secondary" onClick={() => edit(topic)}>Sửa</button>
        <button className="btn btn-outline" style={{ marginLeft: 8 }} onClick={() => archive(topic)}>Lưu trữ</button>
      </div>)}
    </div>
  </div>;
}
