"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { PublicShell } from "@/components/public-shell";

type Scenario = {
  id: string; title: string; platform: string; senderName: string;
  context: string; question: string;
  options: { id: string; label: string; text: string; correct?: boolean }[];
};
type Result = {
  correct: boolean; timedOut?: boolean; feedback: string; consequence?: string;
  correctOption?: string; explanation: string; redFlags: string[]; lesson: string;
};

export default function ScenarioPage() {
  const { slug, scenarioId } = useParams<{ slug: string; scenarioId: string }>();
  const [scenario, setScenario] = useState<Scenario | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [chosen, setChosen] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [started, setStarted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [seconds, setSeconds] = useState(12);

  useEffect(() => {
    fetch(`/api/scenarios/${encodeURIComponent(scenarioId)}`)
      .then(async (r) => { if (!r.ok) throw new Error(); return r.json(); })
      .then(setScenario)
      .catch(() => setError("Không tìm thấy tình huống."))
      .finally(() => setLoading(false));
  }, [scenarioId]);

  useEffect(() => {
    if (!started || paused || busy || result || seconds <= 0) return;
    const id = window.setTimeout(() => setSeconds(seconds - 1), 1000);
    return () => window.clearTimeout(id);
  }, [started, paused, busy, result, seconds]);

  useEffect(() => {
    if (started && seconds === 0 && !paused && !result && !busy) void answer("__timeout__");
    // The answer operation is triggered once at zero; busy prevents duplicate calls.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seconds, started, paused, result, busy]);

  async function start() {
    if (busy) return;
    setBusy(true);
    try {
      const response = await fetch("/api/practice/start", { method: "POST" });
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.error ?? "Không bắt đầu được phiên luyện tập.");
      }
      setStarted(true);
      setPaused(false);
    } catch (cause) { toast.error(cause instanceof Error ? cause.message : "Không bắt đầu được phiên luyện tập."); }
    finally { setBusy(false); }
  }

  async function answer(optionId: string) {
    if (!scenario || busy) return;
    setChosen(optionId);
    setBusy(true);
    try {
      const response = await fetch("/api/practice/answer", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ scenarioId: scenario.id, optionId }),
      });
      const data = await response.json() as Result & { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Không lưu được kết quả.");
      setResult(data);
      if (data.correct) toast.success("Phản xạ an toàn!");
      else if (data.timedOut) toast.warning("Hết 12 giây. Hãy xem phân tích.");
      else toast.error("Hãy xem phân tích và thử lại.");
    } catch (e) {
      setChosen("");
      toast.error(e instanceof Error ? e.message : "Không lưu được kết quả");
      setPaused(true);
    } finally { setBusy(false); }
  }

  function retry() {
    setResult(null); setChosen(""); setSeconds(12); setStarted(false); setPaused(false);
  }

  return <PublicShell><main>
    <div className="subhero"><div className="container">
      <Link href={`/training/${slug}`} style={{ color: "#67e8f9" }}>← Về chuyên đề</Link>
      <h1 style={{ fontSize: "clamp(2rem,4vw,3.3rem)" }}>{scenario?.title ?? "Tình huống"}</h1>
      <p>GIẢ LẬP GIÁO DỤC · Không mở các liên kết xuất hiện trong tình huống.</p>
    </div></div>
    <div className="container page" style={{ maxWidth: 850 }}>
      {loading && <div className="card card-pad">Đang tải tình huống...</div>}
      {error && <div className="notice bad">{error}</div>}
      {scenario && <>
        <div className="card card-pad" style={{ marginBottom: 22 }}>
          <span className="pill">Mô phỏng {scenario.platform}</span>
          <h3 style={{ marginTop: 18 }}>{scenario.senderName}</h3>
          <div className="sim-message">{scenario.context}</div>
        </div>
        <div className="card card-pad">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <strong>Phản xạ 12 giây</strong><strong style={{ color: seconds <= 4 ? "#dc2626" : "#2563eb", fontSize: 24 }}>{seconds}s</strong>
          </div>
          <div className="progress" style={{ margin: "12px 0 18px" }}><span style={{ width: `${seconds / 12 * 100}%` }}/></div>
          {!started && <button className="btn btn-primary" disabled={busy} onClick={() => void start()}>{busy ? "Đang chuẩn bị..." : "Bắt đầu 12 giây"}</button>}
          {started && !result && <button className="btn btn-outline" disabled={busy} onClick={() => setPaused(!paused)}>{paused ? "Tiếp tục" : "Tạm dừng"}</button>}
          <h2 style={{ fontSize: 25 }}>{scenario.question}</h2>
          {paused && !result && <div className="notice warn">Đồng hồ đang tạm dừng. Nhấn “Tiếp tục” để trả lời.</div>}
          {busy && started && !result && <div className="notice" role="status">Đang kiểm tra đáp án và lưu tiến độ...</div>}
          {result && <div className={`notice ${result.correct ? "good" : result.timedOut ? "warn" : "bad"}`} role="status" style={{ marginTop: 14 }}>
            <strong>{result.correct ? "Chính xác!" : result.timedOut ? "Hết thời gian" : "Chưa chính xác"}</strong> Đáp án đúng: {result.correctOption}.
          </div>}
          <div className="grid" style={{ marginTop: 24 }}>
            {scenario.options.map((option) => {
              const isCorrectOption = result ? (option.correct ?? option.label === result.correctOption) : false;
              const isWrongChoice = Boolean(result && !result.correct && chosen === option.id && !isCorrectOption);
              const isChecking = busy && chosen === option.id && !result;
              return <button className="option" key={option.id}
              disabled={!started || paused || busy || !!result} onClick={() => answer(option.id)}
              style={isCorrectOption ? { borderColor: "#10b981", background: "#ecfdf5", color: "#064e3b", boxShadow: "0 0 0 2px #10b98133" } : isWrongChoice ? { borderColor: "#ef4444", background: "#fef2f2", color: "#7f1d1d" } : isChecking ? { borderColor: "#2563eb", background: "#eff6ff", color: "#1e3a8a" } : {}}>
              <span className="option-label" style={isCorrectOption ? { background: "#059669", color: "white" } : isWrongChoice ? { background: "#dc2626", color: "white" } : {}}>{option.label}</span>
              <span style={{ flex: 1 }}>{option.text}</span>
              {isChecking && <strong style={{ color: "#1d4ed8", whiteSpace: "nowrap" }}>Đang kiểm tra...</strong>}
              {isCorrectOption && <strong style={{ color: "#047857", whiteSpace: "nowrap" }}>✓ Đáp án đúng</strong>}
              {isWrongChoice && <strong style={{ color: "#b91c1c", whiteSpace: "nowrap" }}>✕ Bạn đã chọn</strong>}
            </button>;
            })}
          </div>
          {result && <div className={`notice ${result.correct ? "good" : result.timedOut ? "warn" : "bad"}`} style={{ marginTop: 24 }}>
            <strong>{result.correct ? "Phản xạ an toàn · +20 XP khi hoàn thành chuyên đề" : result.timedOut ? "Hết 12 giây phản xạ" : "Cần xem lại cách xử lý"}</strong>
            <p>{result.feedback}</p>
            {result.consequence && <p><strong>Hậu quả giả lập:</strong> {result.consequence}</p>}
            <p><strong>Đáp án an toàn:</strong> {result.correctOption} · {result.explanation}</p>
            <strong>Các Cờ Đỏ:</strong><ul>{result.redFlags.map((flag) => <li key={flag}>{flag}</li>)}</ul>
            <p><strong>Bài học:</strong> {result.lesson}</p>
          </div>}
          {result && <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 18 }}>
            <button className="btn btn-outline" onClick={retry}>Thử lại</button>
            <Link className="btn btn-primary" href={`/training/${slug}`}>Xem tình huống khác</Link>
            <Link className="btn btn-secondary" href="/training">Xem tiến độ</Link>
          </div>}
        </div>
      </>}
    </div>
  </main></PublicShell>;
}
