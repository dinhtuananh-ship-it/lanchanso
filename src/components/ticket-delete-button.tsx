"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

export function TicketDeleteButton({ id }: { id: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function remove() {
    if (!window.confirm("Xóa vĩnh viễn phiếu này? Phản hồi, lịch sử và ảnh đính kèm cũng sẽ bị xóa; mã tra cứu sẽ không dùng được nữa. Thao tác này không thể hoàn tác.")) return;
    setBusy(true);
    try {
      const response = await fetch(`/api/admin/tickets/${id}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Không xóa được phiếu");
      toast.success("Đã xóa phiếu");
      router.replace("/admin/questions");
      router.refresh();
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Không xóa được phiếu");
      setBusy(false);
    }
  }

  return <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 12 }}>
    <button type="button" className="btn btn-danger" disabled={busy} onClick={() => void remove()}>{busy ? "Đang xóa..." : "Xóa phiếu"}</button>
  </div>;
}
