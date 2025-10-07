const BASE = "/api"; // proxas i dev
const API_KEY = "26192887ec48f76ab54167238ae16688";

/**
 * Typad fetch-funktion som hanterar JSON-svar och fel.
 * @param path - API-endpoint, t.ex. "/sports"
 * @param init - Valfria fetch-inställningar (headers, method, body, etc.)
 * @returns Promise<T> - Typad data från servern
 */
export async function api<T = unknown>(
  path: string,
  init: RequestInit = {}
): Promise<T | null> {
  const sep = path.includes("?") ? "&" : "?";
  const res = await fetch(`${BASE}${path}${sep}apikey=${API_KEY}`, {
    headers: { "Content-Type": "application/json" },
    ...init,
  });

  // 🔍 Kontrollera content-type
  const ct = res.headers.get("content-type") || "";

  // ⚠️ Hantera HTTP-fel
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`${res.status} ${res.statusText}: ${text.slice(0, 120)}`);
  }

  // ⚠️ Kontrollera att svaret är JSON
  if (!ct.includes("application/json")) {
    const text = await res.text();
    throw new Error(
      `Expected JSON but got ${ct}. First 120 chars: ${text.slice(0, 120)}`
    );
  }

  // 🧠 Returnera null om status är 204 (No Content)
  return res.status === 204 ? null : res.json();
}
