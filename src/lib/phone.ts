import { z } from "zod";

// Rwandan numbers can be typed without the country code
export function cleanPhone(typed: string) {
  const text = typed.replace(/[\s().-]/g, "").replace(/^00/, "+");
  if (/^0?7\d{8}$/.test(text)) return `+250${text.slice(-9)}`;
  if (/^2507\d{8}$/.test(text)) return `+${text}`;
  return /^\+[1-9]\d{7,14}$/.test(text) && (!text.startsWith("+250") || /^\+2507\d{8}$/.test(text)) ? text : null;
}

export const phoneNumber = z.string("Enter a phone number.").max(40).transform((typed, context) => {
  const phone = cleanPhone(typed);
  if (!phone) context.addIssue({ code: "custom", message: "Enter a valid phone number, such as 0788 123 456." });
  return phone ?? z.NEVER;
});

// Better Auth needs an email, so each phone number gets one that is never used
export const loginEmail = (phone: string) => `${phone.slice(1)}@phone.invalid`;

export const showPhone = (phone: string) => phone.replace(/^\+250(\d{3})(\d{3})(\d{3})$/, "0$1 $2 $3");
