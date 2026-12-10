import { AdminShell } from "@/components/admin-shell";
import { TicketDetailClient } from "@/components/ticket-detail-client";
export const dynamic="force-dynamic";
export default async function TicketPage({params}:{params:Promise<{id:string}>}){const {id}=await params;return <AdminShell title="Xử lý phiếu"><TicketDetailClient id={id}/></AdminShell>}
