import { ApiError } from "./api";
import { currentUser } from "./current-user";

type Options = { allowPending?: boolean; allowPasswordChange?: boolean };

export async function requireUser(request: Request, options: Options = {}) {
  const me = await currentUser(request.headers);
  if (!me) throw new ApiError(401, "Log in first.");
  if (me.mustChangePassword && !options.allowPasswordChange) throw new ApiError(403, "Choose a new password first.");
  if (me.status === "pending" && !options.allowPending) throw new ApiError(403, "Your account is waiting for approval.");
  return me;
}

export async function requireManager(request: Request) {
  const me = await requireUser(request);
  if (me.role !== "manager") throw new ApiError(403, "Only a manager can do this.");
  return me;
}
