import { AppShell } from "@/components/app-shell";
import { dayStatus } from "@/lib/lunches";
import { requireViewer } from "@/lib/viewer";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const [viewer, status] = await Promise.all([requireViewer(), dayStatus()]);
  return (
    <AppShell manager={viewer.role === "manager"} secondsLeft={status.open ? status.secondsLeft : null}>
      {children}
    </AppShell>
  );
}
