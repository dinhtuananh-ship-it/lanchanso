import { AdminShell } from "@/components/admin-shell";
import { UsersClient } from "@/components/users-client";
export const dynamic = "force-dynamic";
export default function UsersPage() { return <AdminShell title="Người dùng" roles={["SUPER_ADMIN", "ADMIN"]}><UsersClient/></AdminShell>; }
