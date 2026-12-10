import { AdminShell } from "@/components/admin-shell";
import { DashboardClient } from "@/components/dashboard-client";
export const dynamic="force-dynamic";
export default function AnalyticsPage(){return <AdminShell title="Thống kê hoạt động" roles={["SUPER_ADMIN","ADMIN"]}><DashboardClient/></AdminShell>}
