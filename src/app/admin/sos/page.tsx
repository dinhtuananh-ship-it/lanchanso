import { AdminShell } from "@/components/admin-shell";
import { SosInbox } from "@/components/sos-inbox";

export default function AdminSosPage() {
  return <AdminShell title="Tin nhắn SOS"><SosInbox /></AdminShell>;
}
