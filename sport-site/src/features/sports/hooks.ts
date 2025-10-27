import { useEffect, useState } from "react";
import { SportsApi } from "./api";
import type { Sport, League, Team, EventItem } from "./api";
import type { Player } from "./types/players";

type TeamWithMeta = Team & {
  leagueName?: string;
  sportName?: string;
  seasonName?: string;
  logoUrl?: string | null;
  gender?: string;
  leagueId?: string | number;
};

// =====================================================
// 🧩 Hjälpfunktion: plocka alltid ut en array ur ett API-svar
// =====================================================
function pickList<T>(res: unknown, field: string): T[] {
  if (Array.isArray(res)) return res;
  if (res && typeof res === "object" && Array.isArray((res as any)[field])) {
    return (res as any)[field];
  }
  return [];
}

// =====================================================
// 🏀 useSports()
// =====================================================
export function useSports() {
  const [data, setData] = useState<Sport[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [err, setErr] = useState<Error | null>(null);

  useEffect(() => {
    let live = true;
    (async () => {
      try {
        setLoading(true);
        const res = await SportsApi.sports();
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
  }, []);

  return { data, loading, err };
}

// =====================================================
// 🏆 useLeagues()
// =====================================================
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

        const leagues =
          (res as any).leagues?.map((l: any) => ({
            id: l.id,
            name: l.name,
            season: l.season?.name ?? null,
            teamClass: l.teamClass ?? null,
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
// 🏒 useTeams()
// =====================================================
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
        const res = await SportsApi.teamsByLeague(leagueId);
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

// =====================================================
// 🧍 usePlayers()
// =====================================================
export function usePlayers(
  teamId: string | number | null,
  leagueId: string | number | null,
  type: "point" | "assist" | "scoring" | "booking" | "send-off" = "point"
) {
  const [data, setData] = useState<Player[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [err, setErr] = useState<Error | null>(null);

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

        const fetchFn = endpointMap[type];
        const allPlayers = await fetchFn(leagueId);
        if (!live) return;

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
  }, [teamId, leagueId, type]);

  return { data, loading, err };
}

// =====================================================
// 🏟️ useEvents()
// =====================================================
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
        const arr = await SportsApi.events(leagueId);
        if (!live) return;
        setData(Array.isArray(arr) ? arr : []);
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

// =====================================================
// 🌍 useAllTeams() – hämtar alla lag (Herr/Dam fix)
// =====================================================
export function useAllTeams() {
  const [data, setData] = useState<TeamWithMeta[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [err, setErr] = useState<Error | null>(null);

  useEffect(() => {
    let live = true;
    (async () => {
      try {
        setLoading(true);
        const sportsRes = await SportsApi.sports();
        const sports = Array.isArray(sportsRes)
          ? sportsRes
          : (sportsRes as any)?.sports ?? [];

        if (!Array.isArray(sports)) throw new Error("Invalid sports data");

        const allLeagues: (League & { sportName?: string })[] = [];

        // === Hämta alla ligor per sport ===
        for (const sport of sports) {
          try {
            const leaguesRes = await SportsApi.leaguesBySport(sport.id);
            const leagues = Array.isArray(leaguesRes)
              ? leaguesRes
              : (leaguesRes as any)?.leagues ?? [];
            (leagues as League[]).forEach((l: League) =>
              allLeagues.push({ ...l, sportName: sport.name })
            );
          } catch (e) {
            console.warn("Misslyckades hämta ligor för sport:", sport.name, e);
          }
        }

        const allTeams: TeamWithMeta[] = [];

        // === Hämta alla lag per liga ===
        for (const league of allLeagues) {
          try {
            const teamsRes = await SportsApi.teamsByLeague(league.id);
            const teams = Array.isArray(teamsRes)
              ? teamsRes
              : (teamsRes as any)?.teams ?? [];

            const seasonName =
              (league as any)?.season?.name ??
              (league as any)?.season ??
              undefined;

            (teams as Team[]).forEach((t: Team) => {
              // --- Ny: gender bestäms smart ---
              const teamClassArr = Array.isArray((t as any).teamClass)
                ? (t as any).teamClass
                : (t as any).teamClass
                ? [(t as any).teamClass]
                : [];

              const leagueClassArr = Array.isArray((league as any).teamClass)
                ? (league as any).teamClass
                : (league as any).teamClass
                ? [(league as any).teamClass]
                : [];

              const rawClass: string | null =
                teamClassArr[0] ?? leagueClassArr[0] ?? null;

              const leagueNameLc = (league.name ?? "").toLowerCase();
              const heuristicClass =
                /sdhl|dam|women/.test(leagueNameLc)
                  ? "WOMEN"
                  : /shl|allsvenskan|herr|men/.test(leagueNameLc)
                  ? "MEN"
                  : null;

              const effectiveClass = rawClass ?? heuristicClass;

              let gender: string = "unknown";
              switch (effectiveClass) {
                case "MEN":
                  gender = "men";
                  break;
                case "WOMEN":
                  gender = "women";
                  break;
                case "BOYS":
                  gender = "boys";
                  break;
                case "GIRLS":
                  gender = "girls";
                  break;
                case "MIX":
                  gender = "mixed";
                  break;
              }

              allTeams.push({
                ...t,
                leagueId: league.id,
                leagueName: league.name,
                sportName: league.sportName,
                seasonName,
                gender,
                logoUrl: t.logos?.small ?? null,
              });
            });
          } catch (e) {
            console.warn("Misslyckades hämta lag för liga:", league.name, e);
          }
        }

        if (live) setData(allTeams);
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
