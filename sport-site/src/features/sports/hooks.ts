import { useEffect, useState } from "react";
import { SportsApi } from "./api";
import type { Sport, League, Team, EventItem } from "./api";
import type {Player} from "./types/players"
// ✅ Type-import: vi hämtar endast typerna (inte själva funktionerna) från ./api
// Det gör koden tydligare och minskar bundlestorlek.

type TeamWithMeta = Team & {
  leagueName?: string;
  sportName?: string;
  seasonName?: string;
  logoUrl?: string | null;
};

// =====================================================
// 🧩 Hjälpfunktion: plocka alltid ut en array ur ett API-svar
// =====================================================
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
  const [data, setData] = useState<Sport[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [err, setErr] = useState<Error | null>(null);

  useEffect(() => {
    let live = true; // Undvik state-uppdatering efter att komponenten unmountas.

    (async () => {
      try {
        setLoading(true);
        const res = await SportsApi.sports(); // Hämtar sporter via API
        if (!live) return;
        setData(pickList<Sport>(res, "sports"));
      } catch (e) {
        if (live) setErr(e as Error);
      } finally {
        if (live) setLoading(false);
      }
    })();

    return () => {
      live = false;
    };
  }, []); // Körs bara en gång vid mount

  return { data, loading, err };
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

        // Anpassa resultatet om API:t returnerar { leagues: [...] }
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
        const res = await SportsApi.teamsByLeague(leagueId);
        // Kan returnera { teams: [...] } eller bara en lista
        if (!live) return;
        setData(pickList<Team>(res, "teams"));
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

export function usePlayers(
  teamId: string | number | null,
  leagueId: string | number | null,
  type: "point" | "assist" | "scoring"|"booking"|"send-off" = "point" // 👈 Ny parameter
) {
  const [data, setData] = useState<Player[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [err, setErr] = useState<Error | null>(null);
  console.log(leagueId);

  useEffect(() => {
    let live = true;

    if (!teamId || !leagueId) {
      setData([]);
      setErr(null);
      setLoading(false);
      return;
    }

    (async () => {
      try {
        setLoading(true);

        const endpointMap = {
          assist: SportsApi.assistLeadersByLeague,
          scoring: SportsApi.goalLeadersByLeague,
          booking: SportsApi.bookingLeadersByLeague,
          "send-off": SportsApi.sendOffLeadersByLeague, 
          point: SportsApi.pointLeadersByLeague,
        };

        // 🔍 Hämta rätt funktion utifrån 'type'
        const fetchFn = endpointMap[type];
        const allPlayers = await fetchFn(leagueId);

        if (!live) return;

        // 👇 Filtrera fram rätt lag
        const teamPlayers = allPlayers.filter(
          (p: any) => String(p.team?.id) === String(teamId)
        );

        setData(teamPlayers);
      } catch (e) {
        if (live) setErr(e as Error);
      } finally {
        if (live) setLoading(false);
      }
    })();

    return () => {
      live = false;
    };
  }, [teamId, leagueId, type]); // 👈 Lägg till `type` som dependency

  return { data, loading, err };
}


//------------------------------------------------------------------------------------
//  UseEvents
//------------------------------------------------------------------------------------


export function useEvents(leagueId: string | number | null) {
  const [data, setData] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(false);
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
        console.log("[useEvents] leagueId =", leagueId);

        const arr = await SportsApi.events(leagueId);
        console.log("[useEvents] response array length =", arr?.length, arr);

        if (!live) return;
        setData(Array.isArray(arr) ? arr : []);
      } catch (e) {
        console.error("[useEvents] error", e);
        if (live) setErr(e as Error);
      } finally {
        if (live) setLoading(false);
      }
    })();

    return () => { live = false; };
  }, [leagueId]);

  return { data, loading, err };
}

export function useAllTeams() {
  const [data, setData] = useState<TeamWithMeta[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [err, setErr] = useState<Error | null>(null);

  useEffect(() => {
    let live = true;

    (async () => {
      try {
        setLoading(true);

        // 🧩 Steg 1: Hämta alla sporter
        const sportsRes = await SportsApi.sports();
        const sports = Array.isArray(sportsRes)
          ? sportsRes
          : (sportsRes as any)?.sports ?? [];

        if (!Array.isArray(sports)) {
          throw new Error("API returned invalid sports format");
        }

        const allLeagues: (League & { sportName?: string })[] = [];

        // 🧩 Steg 2: Hämta ligor för varje sport
        for (const sport of sports) {
          try {
            const leaguesRes = await SportsApi.leaguesBySport(sport.id);
            const leagues = Array.isArray(leaguesRes)
              ? leaguesRes
              : (leaguesRes as any)?.leagues ?? [];

            (leagues as League[]).forEach((l: League) => {
              allLeagues.push({ ...l, sportName: sport.name });
            });
          } catch (e) {
            console.warn("Misslyckades hämta ligor för sport:", sport.name, e);
          }
        }

        const allTeams: TeamWithMeta[] = [];

        // 🧩 Steg 3: Hämta lag för varje liga
        for (const league of allLeagues) {
          try {
            const teamsRes = await SportsApi.teamsByLeague(league.id);
            const teams = Array.isArray(teamsRes)
              ? teamsRes
              : (teamsRes as any)?.teams ?? [];

            (teams as Team[]).forEach((t: Team) => {
              allTeams.push({
                ...t,
                leagueName: league.name,
                sportName: league.sportName,
                 logoUrl: t.logos?.small ?? null,
                seasonName:
      (league as any)?.season?.name ?? // när API:t returnerar objekt
      (league as any)?.season ??       // när useLeagues redan mappat till sträng
      undefined,
              });
            });
          } catch (e) {
            console.warn("Misslyckades hämta lag för liga:", league.name, e);
          }
        }

        if (live) setData(allTeams);
      } catch (e) {
        console.error("Fel i useAllTeams:", e);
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


