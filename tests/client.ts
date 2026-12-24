export const BASE = process.env.BASE_URL ?? "http://localhost:3100";

export function client() {
  let cookie = "";
  return async (method: string, path: string, data?: unknown, origin = BASE) => {
    const response = await fetch(BASE + path, {
      method,
      headers: { "content-type": "application/json", origin, cookie },
      body: data === undefined ? undefined : JSON.stringify(data),
    });
    const set = response.headers.getSetCookie();
    if (set.length) cookie = set.map((value) => value.split(";")[0]).join("; ");
    return { status: response.status, body: await response.json().catch(() => null) };
  };
}

