import { handle, ApiError } from "@/lib/api";
import { getAuth } from "@/lib/auth";

// Other Better Auth endpoints would let people edit fields that affect billing
const allowed = new Set(["POST sign-up/email", "POST sign-in/email", "POST sign-out", "GET get-session"]);

const forward = handle(async (request: Request) => {
  const path = new URL(request.url).pathname.replace(/^\/api\/auth\//, "");
  if (!allowed.has(`${request.method} ${path}`)) throw new ApiError(404, "Not found.");
  return getAuth().handler(request);
});

export const GET = forward;
export const POST = forward;
