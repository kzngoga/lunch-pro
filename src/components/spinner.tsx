import { Loader2Icon } from "lucide-react";
import { cn } from "@/lib/utils";

export function Spinner({ className }: { className?: string }) {
  return <Loader2Icon role="img" aria-label="Loading" className={cn("inline size-4 shrink-0 animate-spin", className)} />;
}
