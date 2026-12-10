"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

type Topic = { id: string; title: string };
type Option = { label: string; text: string; correct: boolean; feedback: string; consequence?: string };
type Scenario = {
  id: string; slug: string; title: string; platform: string; senderName: string;
  context: string; question: string; explanation: string; redFlags: string[];
  lesson: string; xp: number; published: boolean; topicId: string;
  topic: { title: string }; options: Option[];
};
type Form = { topicId: string; title: string; platform: string; senderName: string; context: string; question: string; explanation: string; xp: number; published: boolean; options: Option[] };
const emptyForm = (): Form => ({ topicId: "", title: "", platform: "Messenger", senderName: "", context: "", question: "", explanation: "", xp: 20, published: true, options: ["A", "B", "C", "D"].map((label) => ({ label, text: "", correct: false, feedback: "" })) });

export function ScenariosClient() {
  const [items, setItems] = useState<Scenario[] | null>(null);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [editing, setEditing] = useState<Scenario | null>(null);
  const [form, setForm] = useState<Form>(emptyForm());
  const [show, setShow] = useState(false);
  const load = useCallback(() => {
    fetch("/api/admin/scenarios").then((r) => r.json()).then(setItems);
    fetch("/api/admin/topics").then((r) => r.json()).then(setTopics);
  }, []);
  useEffect(() => { load(); }, [load]);

  function add() {
    setEditing(null);
    setForm({ ...emptyForm(), topicId: topics[0]?.id ?? "" });
    setShow(true);
  }
  function edit(scenario: Scenario) {
    setEditing(scenario);
    setForm({ topicId: scenario.topicId, title: scenario.title, platform: scenario.platform, senderName: scenario.senderName, context: scenario.context, question: scenario.question, explanation: scenario.explanation, xp: scenario.xp, published: scenario.published, options: scenario.options.map((option) => ({ ...option, feedback: option.feedback ?? "" })) });
    setShow(true);
  }
  function changeOption(index: number, text: string) {
    setForm((current) => ({ ...current, options: current.options.map((option, i) => i === index ? { ...option, text } : option) }));
  }
  async function save(event: React.FormEvent) {
    event.preventDefault();
    const options = form.options.map((option) => ({ ...option, feedback: option.correct ? form.explanation : (option.feedback || "Hãy đọc lại giải thích và cân nhắc dấu hiệu rủi ro.") }));
    const payload = {
      ...form, options,
      slug: editing?.slug ?? `cau-hoi-${crypto.randomUUID().slice(0, 8)}`,
      title: (form.title.trim() || form.question).slice(0, 160),
      platform: form.platform.trim() || "Tình huống học đường",
      senderName: form.senderName.trim() || "Mô phỏng giáo dục",
      context: form.context.trim() || form.question,
      question: form.question,
      redFlags: editing?.redFlags?.length ? editing.redFlags : ["Kiểm chứng yêu cầu và danh tính người gửi."],
      lesson: editing?.lesson ?? "S – V – P – R: Dừng lại, kiểm chứng, bảo vệ, báo cáo.",
    };
    const response = await fetch(editing ? `/api/admin/scenarios/${editing.id}` : "/api/admin/scenarios", { method: editing ? "PATCH" : "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
    const result = await response.json();
    if (!response.ok) { toast.error(result.error ?? "Không lưu được câu hỏi"); return; }
    toast.success(editing ? "Đã cập nhật câu hỏi" : "Đã thêm câu hỏi vào chuyên đề");
    setShow(false); setEditing(null); load();
  }
  async function archive(scenario: Scenario) {
    if (!confirm(`Lưu trữ câu hỏi “${scenario.question}”?`)) return;
    const response = await fetch(`/api/admin/scenarios/${scenario.id}`, { method: "DELETE" });
    if (response.ok) { toast.success("Đã lưu trữ câu hỏi"); load(); }
    else toast.error("Không lưu trữ được câu hỏi");
  }

  return <>
    <button className="btn btn-primary" onClick={add} style={{ marginBottom: 20 }}>Thêm câu hỏi</button>
    {show && <div className="card card-pad" style={{ marginBottom: 24 }}>
      <h2 style={{ fontSize: 28 }}>{editing ? "Sửa câu hỏi" : "Thêm câu hỏi vào chuyên đề"}</h2>
      <form onSubmit={save}>
        <label className="field">Chuyên đề
          <select className="input" value={form.topicId} onChange={(event) => setForm({ ...form, topicId: event.target.value })} required>
            <option value="">Chọn chuyên đề</option>{topics.map((topic) => <option key={topic.id} value={topic.id}>{topic.title}</option>)}
          </select>
        </label>
        <label className="field">Câu hỏi<textarea className="input" value={form.question} onChange={(event) => setForm({ ...form, question: event.target.value })} required minLength={5} maxLength={500} placeholder="Nhập câu hỏi hoặc tình huống ngắn"/></label>
        <details className="notice" style={{ marginBottom: 20 }}>
          <summary style={{ cursor: "pointer", fontWeight: 800 }}>Mô phỏng tin nhắn (Messenger)</summary>
          <p className="muted">Nội dung này xuất hiện phía trên câu hỏi trên website. Nếu để trống, hệ thống dùng câu hỏi làm nội dung mô phỏng.</p>
          <label className="field">Tiêu đề tình huống<input className="input" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} maxLength={160} placeholder="Ví dụ: Bẫy 2: Nhờ nhận hộ mã OTP"/></label>
          <label className="field">Nền tảng<input className="input" value={form.platform} onChange={(event) => setForm({ ...form, platform: event.target.value })} maxLength={100} placeholder="Ví dụ: Messenger"/></label>
          <label className="field">Tên người gửi<input className="input" value={form.senderName} onChange={(event) => setForm({ ...form, senderName: event.target.value })} maxLength={100} placeholder="Ví dụ: Minh Hoàng (10A4)"/></label>
          <label className="field">Nội dung tin nhắn<textarea className="input" value={form.context} onChange={(event) => setForm({ ...form, context: event.target.value })} maxLength={5000} placeholder="Nhập tin nhắn mà học sinh sẽ đọc trước khi trả lời"/></label>
        </details>
        <h3>Đáp án A, B, C, D</h3>
        <div className="grid grid-2">{form.options.map((option, index) => <label className="field" key={option.label}>
          <span>Đáp án {option.label} <input type="radio" name="correct-answer" aria-label={`Đáp án ${option.label} là đúng`} checked={option.correct} onChange={() => setForm({ ...form, options: form.options.map((item, i) => ({ ...item, correct: i === index })) })}/>{option.correct && <strong style={{ color: "#059669" }}> Đáp án đúng</strong>}</span>
          <textarea className="input" value={option.text} onChange={(event) => changeOption(index, event.target.value)} required minLength={1} placeholder={`Nhập đáp án ${option.label}`}/>
        </label>)}</div>
        <label className="field">Giải thích đáp án đúng<textarea className="input" value={form.explanation} onChange={(event) => setForm({ ...form, explanation: event.target.value })} required minLength={5} placeholder="Vì sao đây là lựa chọn an toàn?"/></label>
        <label className="field">Điểm XP<input className="input" type="number" min={0} max={100} value={form.xp} onChange={(event) => setForm({ ...form, xp: Number(event.target.value) })}/></label>
        <label style={{ display: "flex", gap: 9, alignItems: "center", marginBottom: 18 }}><input type="checkbox" checked={form.published} onChange={(event) => setForm({ ...form, published: event.target.checked })}/> Xuất bản câu hỏi</label>
        <button className="btn btn-primary">Lưu câu hỏi</button><button type="button" className="btn btn-outline" style={{ marginLeft: 8 }} onClick={() => setShow(false)}>Hủy</button>
      </form>
    </div>}
    <div className="card card-pad"><h3>Ngân hàng câu hỏi</h3>
      {!items && "Đang tải..."}{items?.length === 0 && "Chưa có câu hỏi."}
      <div className="table-wrap"><table><thead><tr><th>Câu hỏi</th><th>Chuyên đề</th><th>Đáp án</th><th>XP</th><th>Trạng thái</th><th></th></tr></thead><tbody>
        {items?.map((scenario) => <tr key={scenario.id}><td>{scenario.question}</td><td>{scenario.topic.title}</td><td>{scenario.options.find((option) => option.correct)?.label ?? "—"}</td><td>{scenario.xp}</td><td>{scenario.published ? "Đã xuất bản" : "Bản nháp"}</td><td><button className="btn btn-secondary" onClick={() => edit(scenario)}>Sửa</button> <button className="btn btn-outline" onClick={() => archive(scenario)}>Lưu trữ</button></td></tr>)}
      </tbody></table></div>
    </div>
  </>;
}
