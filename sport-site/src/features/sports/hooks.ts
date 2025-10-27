import { useEffect, useState } from "react";
import { SportsApi } from "./api";
import type { League } from "./types/leagues"
import type { Sport } from "./types/sports"
import type { Team } from "./types/teams"
import type { EventItem } from "./types/event-item"
import type {Player} from "./types/players"
import type { GameEvent } from "./types/game-event";
// ✅ Type-import: vi hämtar endast typerna (inte själva funktionerna) från ./api
// Det gör koden tydligare och minskar bundlestorlek.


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

export function useEventById(eventId: string | number | null) {
  const [data, setData] = useState<EventItem | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<Error | null>(null);

  useEffect(() => {
    let live = true;

    if (!eventId) {
      setData(null);
      setErr(null);
      setLoading(false);
      return;
    }

    (async () => {
      try {
        setLoading(true);
        const res = await SportsApi.eventById(eventId);
        if (!live) return;
        setData(res);
      } catch (e) {
        if (live) setErr(e as Error);
      } finally {
        if (live) setLoading(false);
      }
    })();

    return () => { live = false };
  }, [eventId]);

  return { data, loading, err };
}

//denna funktion hämtar den senaste laguppställningen och formationen på den
export function useLatestLineup(
  teamId: string | number | null,
  leagueId: string | number | null
) {
  const [data, setData] = useState<any[]>([]);
  const [formation, setFormation] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<Error | null>(null);

  useEffect(() => {
    let live = true;
    if (!teamId || !leagueId) return;

    (async () => {
      try {
        setLoading(true);

        const events = await SportsApi.events(leagueId, 300);
        if (!Array.isArray(events) || events.length === 0) return;

        
        const sorted = [...events].sort(
          (a, b) =>
            new Date(b.startDate).getTime() - new Date(a.startDate).getTime()
        );

        
        const latest = sorted.find(
          (ev) =>
            (String(ev.homeTeam?.id) === String(teamId) ||
              String(ev.visitingTeam?.id) === String(teamId)) &&
            ev.status === "FINISHED"
        );

        if (!latest) {
          console.warn(" Ingen färdigspelad match hittades för laget:", teamId);
          return;
        }

        
        const eventData = await SportsApi.eventById(latest.id);
        if (!eventData) return;

        const isHome = String(eventData.homeTeam?.id) === String(teamId);
        const lineup = isHome
          ? eventData.homeTeamLineup ?? []
          : eventData.visitingTeamLineup ?? [];

        
        const detectedFormation = isHome
          ? eventData.homeTeamFormation ?? null
          : eventData.visitingTeamFormation ?? null;

        console.log("Hittad formation:", detectedFormation);
        console.log("Lineup från event:", lineup);

        const starters = Array.isArray(lineup)
          ? lineup.filter((p) => p.substitute === false)
          : [];

        const normalized = starters.map((p) => ({
          id: p.id,
          name: p.name,
          number: p.number,
          position: p.playerPosition?.name ?? p.playerPosition?.type ?? "",
          substitute: p.substitute,
        }));

        if (live) {
          setData(normalized);
          setFormation(detectedFormation);
        }
      } catch (e) {
        if (live) {
          setErr(e as Error);
          setData([]);
          setFormation(null);
        }
      } finally {
        if (live) setLoading(false);
      }
    })();

    return () => {
      live = false;
    };
  }, [teamId, leagueId]);

  return { data, formation, loading, err };
}

//Returnerar matchfakta och returnerar typen GameEvent
export function useGameEventById(eventId: string | number | null) {
  const [data, setData] = useState<GameEvent | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<Error | null>(null);

  useEffect(() => {
    let live = true;

    if (!eventId) {
      setData(null);
      setErr(null);
      setLoading(false);
      return;
    }

    (async () => {
      try {
        setLoading(true);
        const res = await SportsApi.eventById(eventId); // 👈 samma API-anrop som i din gamla hook

        if (!live) return;

        // Ibland ligger data inuti "data" beroende på API: t.ex. { data: {...} }
        const payload: GameEvent =
          (res?.data as GameEvent) ?? (res as GameEvent);

        setData(payload);
      } catch (e) {
        if (live) setErr(e as Error);
      } finally {
        if (live) setLoading(false);
      }
    })();

    return () => {
      live = false;
    };
  }, [eventId]);

  return { data, loading, err };
}


