import { AppNav } from "@/components/shell/app-nav";
import { requireUser } from "@/features/auth/guards";

export const dynamic = "force-dynamic";

export default async function ProtectedLayout({ children }: { children: React.ReactNode }) {
  await requireUser();
  return <div className="app-shell"><AppNav />{children}</div>;
}
