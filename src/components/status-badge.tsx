export function StatusBadge({ status }: { status: "paid" | "unpaid" }) {
  return (
    <span className={`rounded-full px-3 py-1 text-sm font-semibold ${status === "paid" ? "bg-highlight text-foreground" : "bg-muted text-foreground"}`}>
      {status === "paid" ? "Paid" : "Unpaid"}
    </span>
  );
}
