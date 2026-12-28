import { z } from "zod";

export const companyInput = z.object({
  name: z.string().trim().min(1, "Enter the company name.").max(100),
  payPeriod: z.enum(["weekly", "biweekly", "monthly", "custom"]),
});
