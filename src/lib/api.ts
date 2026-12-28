import { APIError } from "better-auth";
import { z } from "zod";
import { withRequestDb } from "@/db";

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

function checkOrigin(request: Request) {
  if (request.method === "GET") return;
  const origin = request.headers.get("origin");
  const allowed = new URL(process.env.BETTER_AUTH_URL ?? request.url).origin;
  if (origin && origin !== allowed) throw new ApiError(403, "Request not allowed.");
}

function errorResponse(error: unknown) {
  if (error instanceof ApiError) return Response.json({ error: error.message }, { status: error.status });
  if (error instanceof z.ZodError) return Response.json({ error: error.issues[0].message }, { status: 400 });
  if (error instanceof APIError) {
    return Response.json({ error: error.body?.message ?? "Request failed." }, { status: error.statusCode });
  }
  const cause = (error as { cause?: { code?: string; constraint?: string } }).cause;
  if (cause?.code === "23505") {
    const message = cause.constraint?.startsWith("user_") ? "That phone number is already used." : "That already exists.";
    return Response.json({ error: message }, { status: 409 });
  }
  console.error(error);
  return Response.json({ error: "Something went wrong." }, { status: 500 });
}

export function handle<C>(fn: (request: Request, context: C) => Promise<unknown>) {
  return async (request: Request, context: C) => {
    try {
      checkOrigin(request);
      const result = await withRequestDb(() => fn(request, context));
      return result instanceof Response ? result : Response.json(result ?? { ok: true });
    } catch (error) {
      return errorResponse(error);
    }
  };
}

export async function body<T extends z.ZodType>(request: Request, schema: T): Promise<z.infer<T>> {
  const data = await request.json().catch(() => {
    throw new ApiError(400, "Send valid JSON.");
  });
  return schema.parse(data);
}

export function numericId(value: string) {
  const id = Number(value);
  if (!Number.isInteger(id) || id < 1) throw new ApiError(404, "Not found.");
  return id;
}
