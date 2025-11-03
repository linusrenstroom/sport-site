const BASE = "/api";
const API_KEY = "26192887ec48f76ab54167238ae16688";

export async function api<T = unknown>(
  path: string,
  init: RequestInit = {}
): Promise<T | null> {
  const sep = path.includes("?") ? "&" : "?";

  const res = await fetch(`${BASE}${path}${sep}apikey=${API_KEY}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });

  const ct = res.headers.get("content-type") || "";

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`${res.status} ${res.statusText}: ${text.slice(0, 120)}`);
  }

  if (!ct.includes("application/json")) {
    const text = await res.text();
    throw new Error(
      `Expected JSON but got ${ct}. First 120 chars: ${text.slice(0, 120)}`
    );
  }

  return res.status === 204 ? null : res.json();
}
