import { AdminShell } from "@/components/admin-shell";
import { ScenariosClient } from "@/components/scenarios-client";
export const dynamic="force-dynamic";
export default function ScenariosPage(){return <AdminShell title="Quản lý tình huống" roles={["SUPER_ADMIN","ADMIN"]}><ScenariosClient/></AdminShell>}
