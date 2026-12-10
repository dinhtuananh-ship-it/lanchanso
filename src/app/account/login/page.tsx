"use client";

import { useState } from "react";
import Link from "next/link";
import { PublicShell } from "@/components/public-shell";
import { toast } from "sonner";
import { signIn } from "next-auth/react";

export default function LearnerLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    try {
      const response = await fetch("/api/auth/learner/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ email, password }),
      });
      const data = await response.json();

      if (response.ok) {
        const next = new URLSearchParams(window.location.search).get("next");
        const destination = next && /^\/(training|clinic|mailbox|scan|handbook|sos)(\/|\?|$)/.test(next) ? next : "/";
        window.location.assign(destination);
        return;
      }
      if (response.status !== 401) {
        throw new Error(data.error || "Không đăng nhập được");
      }

      const admin = await signIn("credentials", { redirect: false, email, password });
      if (admin?.ok && !admin.error) {
        window.location.assign("/admin");
        return;
      }
      throw new Error(data.error || "Email hoặc mật khẩu không đúng");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Không đăng nhập được");
    } finally {
      setBusy(false);
    }
  }

  return <PublicShell><main className="container page" style={{ maxWidth: 520 }}><div className="card card-pad">
    <span className="eyebrow">TÀI KHOẢN</span>
    <h1 className="auth-heading">Đăng nhập</h1>
    <p className="muted">Admin sẽ vào trang quản lý; học sinh sẽ vào trang chính.</p>
    <form onSubmit={submit}>
      <label className="field">Email<input className="input" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} /></label>
      <label className="field">Mật khẩu<input className="input" type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} /></label>
      <button className="btn btn-primary" disabled={busy}>{busy ? "Đang đăng nhập..." : "Đăng nhập"}</button>
    </form>
    <p>Chưa có tài khoản? <Link className="auth-switch-link" href="/account/register">Đăng ký</Link></p>
  </div></main></PublicShell>;
}
