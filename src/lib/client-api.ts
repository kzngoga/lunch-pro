export async function send<T = unknown>(method: string, url: string, data?: unknown) {
  try {
    const response = await fetch(url, {
      method,
      // Finishes saving even if the page is closed
      keepalive: method !== "GET",
      headers: data === undefined ? undefined : { "content-type": "application/json" },
      body: data === undefined ? undefined : JSON.stringify(data),
    });
    const result = await response.json().catch(() => null);
    if (response.ok) return { data: result as T, error: null };
    return { data: null, error: (result?.error ?? result?.message ?? "Something went wrong.") as string };
  } catch {
    return { data: null, error: "No connection. Try again." };
  }
}

// A full load clears data cached for the previous login
export function reloadTo(path: string) {
  window.location.assign(path);
  return new Promise<void>((resolve) => setTimeout(resolve, 10_000));
}
