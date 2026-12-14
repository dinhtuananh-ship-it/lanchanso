"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export function SosNotification() {
  const [unread, setUnread] = useState(0);
  useEffect(() => {
    let inFlight = false;
    async function refresh() {
      if (document.visibilityState !== "visible" || inFlight) return;
      inFlight = true;
      try {
        const response = await fetch("/api/admin/sos", { cache: "no-store" });
        if (response.ok) setUnread((await response.json() as { unread: boolean }[]).filter(item => item.unread).length);
      } finally { inFlight = false; }
    }
    void refresh().catch(() => {});
    const timer = window.setInterval(() => void refresh().catch(() => {}), 5000);
    document.addEventListener("visibilitychange", refresh);
    return () => { window.clearInterval(timer); document.removeEventListener("visibilitychange", refresh); };
  }, []);
  return <Link href="/admin/sos">Tin nhắn SOS {unread > 0 && <span className="sos-nav-count">{unread}</span>}</Link>;
}
