import { z } from "zod";

export const timeOfDay = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Enter a time such as 10:00.");
export const isoDate = z.iso.date("Enter a date.");
