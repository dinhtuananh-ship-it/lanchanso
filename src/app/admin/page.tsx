import { AdminShell } from "@/components/admin-shell";
import { DashboardClient } from "@/components/dashboard-client";
export const dynamic="force-dynamic";
export default function AdminPage(){return <AdminShell title="Tổng quan"><DashboardClient/></AdminShell>}
