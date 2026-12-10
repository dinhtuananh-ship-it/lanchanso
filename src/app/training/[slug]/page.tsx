"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { PublicShell } from "@/components/public-shell";

type Scenario = { id: string; slug: string; title: string; platform: string; xp: number };
type Topic = { slug: string; title: string; badgeName: string; description: string; _count: { scenarios: number } };

export default function TopicPage() {
  const { slug } = useParams<{ slug: string }>();
  const [items, setItems] = useState<Scenario[] | null>(null);
  const [topic, setTopic] = useState<Topic | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    Promise.all([
      fetch(`/api/scenarios?topic=${encodeURIComponent(slug)}`).then((response) => response.json()),
      fetch("/api/topics").then((response) => response.json()),
    ]).then(([scenarios, topics]) => {
      setItems(scenarios);
      setTopic((topics as Topic[]).find((item) => item.slug === slug) ?? null);
    }).catch(() => setError("Không tải được chuyên đề."));
  }, [slug]);

  return <PublicShell><main>
    <div className="subhero"><div className="container">
      <Link href="/training" style={{ color: "#67e8f9" }}>← Tất cả chuyên đề</Link>
      <h1>{topic?.title ?? "Chuyên đề"}</h1>
      <p>{topic?.description ?? "Các câu hỏi luyện tập theo chủ đề."}</p>
      {topic && <span className="pill">Huy hiệu: {topic.badgeName}</span>}
    </div></div>
    <div className="container page">
      {items && <div className="card card-pad" style={{ marginBottom: 22 }}>
        <strong>{items.length} câu hỏi trong chương này</strong>
        <p className="muted">Mỗi câu có thể làm riêng. XP được cộng khi bạn trả lời đúng; điểm của câu hỏi không bị giới hạn theo số câu trong chương.</p>
      </div>}
      {error && <div className="notice bad">{error}</div>}
      {!items && !error && <div className="card card-pad">Đang tải câu hỏi...</div>}
      {items?.length === 0 && <div className="card card-pad">Chuyên đề chưa có câu hỏi được xuất bản.</div>}
      <div className="grid grid-2">{items?.map((item, index) => <article className="card card-pad" key={item.id}>
        <span className="pill">Câu {index + 1} · {item.xp} XP</span>
        <h3>{item.title}</h3>
        <p className="muted">{item.platform}</p>
        <Link className="btn btn-primary" href={`/training/${slug}/${item.slug}`}>Làm câu hỏi</Link>
      </article>)}</div>
    </div>
  </main></PublicShell>;
}
