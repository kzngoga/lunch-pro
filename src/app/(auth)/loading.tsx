import { AuthScreen } from "@/components/auth-screen";

export default function Loading() {
  return (
    <AuthScreen title="Loading…">
      <div data-loading role="status" aria-label="Loading" className="flex animate-pulse flex-col gap-4">
        <div className="h-12 rounded-xl bg-muted" />
        <div className="h-12 rounded-xl bg-muted" />
        <div className="h-12 rounded-xl bg-muted" />
      </div>
    </AuthScreen>
  );
}
