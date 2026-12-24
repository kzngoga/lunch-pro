import type { ComponentProps } from "react";
import { control } from "@/lib/styles";
import { cn } from "@/lib/utils";

type Props = ComponentProps<"select"> & { label: string; options: [string | number, string][] };

export function SelectField({ label, id, options, className, ...props }: Props) {
  return (
    <label htmlFor={id} className="flex min-w-0 flex-col gap-1.5 text-[15px] font-semibold">
      {label}
      <select id={id} name={id} className={cn(control, "truncate font-normal", className)} {...props}>
        {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
      </select>
    </label>
  );
}
