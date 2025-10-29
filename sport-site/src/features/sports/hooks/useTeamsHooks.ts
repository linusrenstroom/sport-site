import { useEffect, useState, useMemo } from "react";
import { SportsApi } from "../api";
import type { League } from "../types/leagues";
import type { Team } from "../types/teams";

// ======== Typer ========
export type TeamWithMeta = Team & {
  leagueName?: string;
  sportName?: string;
  seasonName?: string;
  logoUrl?: string | null;
  gender?: string;
  leagueId?: string | number;
};

// ======== Hjälpfunktioner ========
function pickList<T>(res: unknown, field: string): T[] {
  if (Array.isArray(res)) return res;
  if (res && typeof res === "object" && Array.isArray((res as any)[field])) {
    return (res as any)[field];
  }
  return [];
}

function seasonWeight(s?: string) {
  if (!s) return -Infinity;
  const nums = s.match(/\d{4}/g)?.map(Number) ?? [];
  return nums.length ? Math.max(...nums) : -Infinity;
}

// ======================================================
// 🟢 useAllTeams — hämtar alla sporter, ligor och lag
// ======================================================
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
              // --- Könsdetektering (heuristik) ---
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

// ======================================================
// 🟡 useTeams — hämtar lag för en specifik liga
// ======================================================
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

// ======================================================
// 🔍 useFilteredTeams — filtrerar alla lag baserat på söktext
// ======================================================
export function useFilteredTeams(searchQuery: string) {
  const { data: allTeams, loading, err } = useAllTeams();

  const filteredTeams = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return [];

    const filteredRaw = (allTeams ?? []).filter((team) =>
      (team?.name ?? "").toLowerCase().includes(query)
    );

    // Deduplicera — behåll senaste säsongen
    const dedupMap = new Map<string, TeamWithMeta>();

    for (const t of filteredRaw) {
      const key = `${(t?.name ?? "").toLowerCase()}__${t?.sportName ?? ""}__${t?.gender ?? ""}`;
      const prev = dedupMap.get(key);
      if (!prev) {
        dedupMap.set(key, t);
      } else {
        const wPrev = seasonWeight(prev?.seasonName);
        const wCurr = seasonWeight(t?.seasonName);
        if (wCurr > wPrev) dedupMap.set(key, t);
      }
    }

    return Array.from(dedupMap.values());
  }, [searchQuery, allTeams]);

  return { filteredTeams, loading, err };
}
