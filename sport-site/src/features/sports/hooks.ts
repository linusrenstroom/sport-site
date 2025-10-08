import { useEffect, useState } from "react";
import { SportsApi } from "./api";
import type { Sport, League, Team } from "./api"; 
// ✅ Type-import: vi hämtar endast typerna (inte själva funktionerna) från ./api
// Det gör koden tydligare och minskar bundlestorlek.

// =====================================================
// ⚙️ 1️⃣ Växla mellan mock och live (baserat på .env-inställning)
// =====================================================
const USE_MOCK =
  (import.meta.env?.VITE_USE_MOCK ?? "false") === "true";
// Vi läser miljövariabeln VITE_USE_MOCK (från .env).
// Om den är "true" används mockdata (lokal testdata).
// Annars används riktiga API-anrop via SportsApi.

// =====================================================
// 🧩 2️⃣ Mock-data — används när USE_MOCK är true
// =====================================================
const MOCK = {
  // Lista med sporter
  sports: [
    { id: 10, name: "Fotboll" },
    { id: 2, name: "Ishockey" },
    { id: 4, name: "Innebandy" },
  ] as Sport[],

  // Ligorna per sport
  leaguesBySport: {
    10: [
      { id: 124439, name: "Allsvenskan" },
      { id: 123935, name: "Damallsvenskan" },
    ],
    2: [
      { id: 125472, name: "SHL" },
      { id: 125554, name: "SDHL" },
    ],
    4: [{ id: 121413, name: "Superligan" }],
  } as Record<string | number, League[]>,

  // Lagen per liga
  teamsByLeague: {
    124439: [
      { id: 9367, name: "AIK" },
      { id: 9368, name: "Djurgården" },
    ],
    123935: [{ id: 3, name: "AIK DFF" }],
    125472: [
      { id: 1171, name: "Brynäs IF" },
      { id: 6, name: "Färjestad" },
    ],
    121413: [
      { id: 14392, name: "IBF Falun" },
      { id: 14563, name: "Storvreta" },
    ],
  } as Record<string | number, Team[]>,
};

// Hjälpfunktion: liten artificiell delay
// Används för att simulera laddning när vi använder mock-data.
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Hjälpfunktion: försöker alltid plocka ut en array ur ett API-svar.
// Vissa API:er returnerar t.ex. { sports: [...] } medan andra bara returnerar [...].
function pickList<T>(res: unknown, field: string): T[] {
  if (Array.isArray(res)) return res; // Om det redan är en array — returnera direkt.
  if (res && typeof res === "object" && Array.isArray((res as any)[field])) {
    // Om det är ett objekt med ett fält som innehåller en array (t.ex. res.sports)
    return (res as any)[field];
  }
  return []; // Annars returnera tom lista (fail safe).
}

// =====================================================
// 🏀 useSports() — Hook för att hämta alla sporter
// =====================================================
export function useSports() {
  // React-state för data, laddning och felhantering
  const [data, setData] = useState<Sport[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [err, setErr] = useState<Error | null>(null);

  useEffect(() => {
    let live = true; // Används för att undvika state-uppdatering efter unmount.

    (async () => {
      try {
        setLoading(true); // Starta laddning

        if (USE_MOCK) {
          // Mockläge – använd lokala data
          await delay(150); // Liten fördröjning för realistisk känsla
          if (!live) return;
          setData(MOCK.sports);
        } else {
          // Live-läge – hämta riktiga data från API
          const res = await SportsApi.sports(); // Kan returnera {sports:[...]} eller bara [...]
          if (!live) return;
          setData(pickList<Sport>(res, "sports"));
        }
      } catch (e) {
        if (live) setErr(e as Error); // Spara eventuellt fel
      } finally {
        if (live) setLoading(false); // Sluta ladda
      }
    })();

    // Cleanup-funktion — körs om komponenten avmonteras
    return () => {
      live = false;
    };
  }, []); // Körs en gång vid mount

  return { data, loading, err }; // Returnerar hookens state till komponenten
}

// =====================================================
// 🏆 useLeagues() — Hook för att hämta ligor per sport
// =====================================================
export function useLeagues(sportId: string | number | null) {
  const [data, setData] = useState<League[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [err, setErr] = useState<Error | null>(null);

  useEffect(() => {
    let live = true;

    if (!sportId) {
      // Om ingen sport är vald, töm datan
      setData([]);
      setErr(null);
      setLoading(false);
      return;
    }

    (async () => {
      try {
        setLoading(true);
        const res = await SportsApi.leaguesBySport(sportId);
        if (!live) return;

        // Vissa API:er returnerar { leagues: [...] }, så vi anpassar oss.
        const leagues =
          (res as any).leagues?.map((l: any) => ({
            id: l.id,
            name: l.name,
            season: l.season?.name ?? null,
          })) ?? res;

        setData(leagues); // Spara listan med ligor
      } catch (e) {
        if (live) setErr(e as Error);
      } finally {
        if (live) setLoading(false);
      }
    })();

    return () => {
      live = false;
    };
  }, [sportId]); // Körs när sportId ändras

  return { data, loading, err };
}

// =====================================================
// 🏒 useTeams() — Hook för att hämta lag per liga
// =====================================================
export function useTeams(leagueId: string | number | null) {
  const [data, setData] = useState<Team[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [err, setErr] = useState<Error | null>(null);

  useEffect(() => {
    let live = true;

    if (!leagueId) {
      // Om ingen liga är vald – töm datan
      setData([]);
      setErr(null);
      setLoading(false);
      return;
    }

    (async () => {
      try {
        setLoading(true);

        if (USE_MOCK) {
          // Använd mockdata för lagen
          await delay(150);
          if (!live) return;
          setData(MOCK.teamsByLeague[leagueId] ?? []);
        } else {
          // Hämta riktiga lag från API
          const res = await SportsApi.teamsByLeague(leagueId); 
          // Kan returnera { teams: [...] } eller bara en lista
          if (!live) return;
          setData(pickList<Team>(res, "teams"));
        }
      } catch (e) {
        if (live) setErr(e as Error);
      } finally {
        if (live) setLoading(false);
      }
    })();

    return () => {
      live = false;
    };
  }, [leagueId]); // Körs varje gång vald liga ändras

  return { data, loading, err };
}
