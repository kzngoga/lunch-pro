import type { ComponentProps } from "react";
import { Spinner } from "@/components/spinner";
import { control } from "@/lib/styles";
import { cn } from "@/lib/utils";

type Props = ComponentProps<"select"> & { label: string; busy?: boolean; options: [string | number, string][] };

export function SelectField({ label, busy, id, options, className, ...props }: Props) {
  return (
    <label htmlFor={id} className="flex min-w-0 flex-col gap-1.5 text-[15px] font-semibold">
      <span className="flex items-center gap-2">{label}{busy && <Spinner />}</span>
      <select id={id} name={id} className={cn(control, "truncate font-normal", className)} aria-busy={busy} {...props}>
        {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
      </select>
    </label>
  );
}
