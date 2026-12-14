import { AdminShell } from "@/components/admin-shell";
import { TicketDetailClient } from "@/components/ticket-detail-client";
import { TicketDeleteButton } from "@/components/ticket-delete-button";
export const dynamic="force-dynamic";
export default async function TicketPage({params}:{params:Promise<{id:string}>}){const {id}=await params;return <AdminShell title="Xử lý phiếu"><TicketDeleteButton id={id}/><TicketDetailClient id={id}/></AdminShell>}
