import { AdminShell } from "@/components/admin-shell";
import { QuestionsClient } from "@/components/questions-client";
export const dynamic="force-dynamic";
export default function QuestionsPage(){return <AdminShell title="Phiếu ẩn danh"><QuestionsClient/></AdminShell>}
