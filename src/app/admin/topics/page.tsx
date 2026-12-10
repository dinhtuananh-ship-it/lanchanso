import { AdminShell } from "@/components/admin-shell";
import { TopicsClient } from "@/components/topics-client";
export const dynamic="force-dynamic";
export default function TopicsPage(){return <AdminShell title="Quản lý chuyên đề" roles={["SUPER_ADMIN","ADMIN"]}><TopicsClient/></AdminShell>}
