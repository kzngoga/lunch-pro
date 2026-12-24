import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { user } from "@/db/schema";
import { ApiError } from "./api";
import { getAuth } from "./auth";

type Options = { allowPending?: boolean; allowPasswordChange?: boolean };

export async function requireUser(request: Request, options: Options = {}) {
  const session = await getAuth().api.getSession({ headers: request.headers });
  if (!session) throw new ApiError(401, "Log in first.");
  const [me] = await getDb().select().from(user).where(eq(user.id, session.user.id));
  if (!me || me.status === "inactive") throw new ApiError(401, "Log in first.");
  if (me.mustChangePassword && !options.allowPasswordChange) throw new ApiError(403, "Choose a new password first.");
  if (me.status === "pending" && !options.allowPending) throw new ApiError(403, "Your account is waiting for approval.");
  return { ...me, sessionId: session.session.id };
}

export async function requireManager(request: Request) {
  const me = await requireUser(request);
  if (me.role !== "manager") throw new ApiError(403, "Only a manager can do this.");
  return me;
}
