import { z } from "zod";
import { body, handle, ApiError } from "@/lib/api";
import { getAuth } from "@/lib/auth";
import { loginEmail, phoneNumber } from "@/lib/phone";

// Other Better Auth endpoints would let people edit fields that affect billing
const allowed = new Set(["POST sign-up/email", "POST sign-in/email", "POST sign-out", "GET get-session"]);

const messages: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "The phone number or password is wrong.",
  USER_ALREADY_EXISTS: "That phone number already has an account.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "That phone number already has an account.",
};

async function withPhone(request: Request, signUp: boolean) {
  const { phone, ...data } = await body(request, z.looseObject({ phone: phoneNumber }));
  const email = loginEmail(phone);
  const headers = new Headers(request.headers);
  headers.delete("content-length");
  const sent = signUp ? { ...data, phone, email } : { ...data, email };
  return new Request(request.url, { method: "POST", headers, body: JSON.stringify(sent) });
}

const forward = handle(async (request: Request) => {
  const path = new URL(request.url).pathname.replace(/^\/api\/auth\//, "");
  if (!allowed.has(`${request.method} ${path}`)) throw new ApiError(404, "Not found.");
  if (!path.endsWith("/email")) return getAuth().handler(request);
  const response = await getAuth().handler(await withPhone(request, path.startsWith("sign-up")));
  if (response.ok) return response;
  const problem = await response.clone().json().catch(() => null);
  return messages[problem?.code] ? Response.json({ error: messages[problem.code] }, { status: response.status }) : response;
});

export const GET = forward;
export const POST = forward;
