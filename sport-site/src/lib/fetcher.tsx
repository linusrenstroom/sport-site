const BASE = "/api";
//nyckel som inte visas till chatGPT hehe
const API_KEY = "26192887ec48f76ab54167238ae16688";

/**
 *  Typad fetch-funktion som hanterar JSON-svar och fel.
 * @param path - API-endpoint, t.ex. "/sports"
 * @param init - Valfria fetch-inställningar (headers, method, body, etc.)
 * @returns Promise<T> - Typad data från servern (eller null)
 */
export async function api<T = unknown>(
  path: string,                    // URL-sökväg till API:t (utan bas-URL)
  init: RequestInit = {}           // Eventuella extra inställningar till fetch (t.ex. POST-body)
): Promise<T | null> {
  
  //  Om path redan innehåller "?" (dvs queryparams), använd "&", annars "?"
  const sep = path.includes("?") ? "&" : "?";

  //  Gör själva nätverksanropet med fetch()
  const res = await fetch(`${BASE}${path}${sep}apikey=${API_KEY}`, {
    headers: { "Content-Type": "application/json" }, // Skickar JSON-header
    ...init,                                         // Lägg till ev. extra inställningar
  });

  //  Hämta Content-Type från svaret (t.ex. "application/json")
  const ct = res.headers.get("content-type") || "";

  //  Om servern svarar med ett fel (t.ex. 404, 500), kasta ett fel
  if (!res.ok) {
    const text = await res.text(); // Läs texten i svaret (kan vara felmeddelande)
    throw new Error(`${res.status} ${res.statusText}: ${text.slice(0, 120)}`);
    //  Skapar ett Error-objekt med status och första delen av texten för enklare debug
  }

  //  Om svaret inte är JSON — kasta ett fel (förväntar oss JSON)
  if (!ct.includes("application/json")) {
    const text = await res.text();
    throw new Error(
      `Expected JSON but got ${ct}. First 120 chars: ${text.slice(0, 120)}`
    );
  }

  //  Om servern svarar med status 204 (No Content) → returnera null
  // Annars → tolka och returnera JSON-innehållet
  return res.status === 204 ? null : res.json();
}
