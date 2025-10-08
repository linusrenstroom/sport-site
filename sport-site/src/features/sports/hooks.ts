import { useEffect, useState } from "react";
import { SportsApi } from "./api";
import type { Sport, League, Team } from "./api"; // ✅ lägg till type-import


// 1️⃣ Växla mellan mock och live (från .env)
const USE_MOCK =
  (import.meta.env?.VITE_USE_MOCK ?? "false") === "true";

// 2️⃣ Mock-data
const MOCK = {
  sports: [
    { id: 10, name: "Fotboll" },
    { id: 2, name: "Ishockey" },
    { id: 4, name: "Innebandy" },
  ] as Sport[],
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

// Hjälpfunktion: liten delay
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// Hjälpfunktion: plocka alltid ut en array ur ett API-svar
function pickList<T>(res: unknown, field: string): T[] {
  if (Array.isArray(res)) return res;
  if (res && typeof res === "object" && Array.isArray((res as any)[field])) {
    return (res as any)[field];
  }
  return [];
}

/**
 * useSports()
 */
export function useSports() {
  console.log("USE_MOCK =", USE_MOCK);
  const [data, setData] = useState<Sport[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [err, setErr] = useState<Error | null>(null);

  useEffect(() => {
    let live = true;

    (async () => {
      try {
        setLoading(true);

        if (USE_MOCK) {
          await delay(150);
          if (!live) return;
          setData(MOCK.sports);
        } else {
          const res = await SportsApi.sports(); // kan vara {sports:[...]} eller [...]
          if (!live) return;
          setData(pickList<Sport>(res, "sports"));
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
  }, []);

  return { data, loading, err };
}

/**
 * useLeagues()
 */
export function useLeagues(sportId: string | number | null) {
  const [data, setData] = useState<League[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [err, setErr] = useState<Error | null>(null);

  useEffect(() => {
    let live = true;

    if (!sportId) {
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

        // vissa API:n returnerar { leagues: [...] }
        const leagues =
          (res as any).leagues?.map((l: any) => ({
            id: l.id,
            name: l.name,
            season: l.season?.name ?? null,
          })) ?? res;

        setData(leagues);
      } catch (e) {
        if (live) setErr(e as Error);
      } finally {
        if (live) setLoading(false);
      }
    })();

    return () => {
      live = false;
    };
  }, [sportId]);

  return { data, loading, err };
}

/**
 * useTeams()
 */
export function useTeams(leagueId: string | number | null) {
  const [data, setData] = useState<Team[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [err, setErr] = useState<Error | null>(null);

  useEffect(() => {
    let live = true;

    if (!leagueId) {
      setData([]);
      setErr(null);
      setLoading(false);
      return;
    }

    (async () => {
      try {
        setLoading(true);

        if (USE_MOCK) {
          await delay(150);
          if (!live) return;
          setData(MOCK.teamsByLeague[leagueId] ?? []);
        } else {
          const res = await SportsApi.teamsByLeague(leagueId); // { metadata, teams: [...] }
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
  }, [leagueId]);

  return { data, loading, err };
}
