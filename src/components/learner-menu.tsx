"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
type Learner = { id: string; name: string; email: string };
export function LearnerMenu() {
  const [learner, setLearner] = useState<Learner | null>(null);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => { fetch("/api/auth/learner/me", { cache: "no-store" }).then((response) => response.json()).then((data) => setLearner(data.user ?? data)).catch(() => {}).finally(() => setLoaded(true)); }, []);
  async function logout() {
    const response = await fetch("/api/auth/learner/logout", { method: "POST", cache: "no-store" });
    if (!response.ok) return;
    setLearner(null);
    window.location.assign("/account/login");
  }
  if (!loaded) return <span aria-hidden="true" style={{ width: 84 }} />;
  return learner ? <span style={{ display: "inline-flex", gap: 8, alignItems: "center" }}><span>{learner.name}</span><button type="button" className="btn btn-outline" onClick={logout} style={{ padding: "8px 10px" }}>Thoát</button></span> : <Link href="/account/login" style={{ color: "#2563eb", fontWeight: 800 }}>Đăng nhập</Link>;
}
