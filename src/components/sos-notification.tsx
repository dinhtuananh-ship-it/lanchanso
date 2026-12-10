"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export function SosNotification() {
  const [unread, setUnread] = useState(0);
  useEffect(() => {
    async function refresh() {
      const response = await fetch("/api/admin/sos", { cache: "no-store" });
      if (response.ok) setUnread((await response.json() as { unread: boolean }[]).filter(item => item.unread).length);
    }
    refresh().catch(() => {});
    const timer = setInterval(() => refresh().catch(() => {}), 5000);
    return () => clearInterval(timer);
  }, []);
  return <Link href="/admin/sos">Tin nhắn SOS {unread > 0 && <span className="sos-nav-count">{unread}</span>}</Link>;
}
