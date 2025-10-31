import { useEffect, useState, useMemo } from "react";
import { SportsApi } from "../api";
import type { League } from "../types/leagues";
import type { Team } from "../types/teams";

// ======== Typer ========
export type TeamWithMeta = Team & {
  leagueName?: string | null;
  sportName?: string | null;
  seasonName?: string;
  logoUrl?: string | null;
  gender?: Team["gender"] | string | null;
  leagueId?: string | number | null;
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

const inferGender = (name?: string | null): Team["gender"] => {
  const lc = (name ?? "").toLowerCase();
  if (/dam|women/.test(lc)) return "women";
  if (/herr|men|shl|allsvenskan/.test(lc)) return "men";
  return null;
};

// ======================================================
// 🟢 useAllTeams — hämtar alla sporter, ligor och lag
// ======================================================
export function useAllTeams(enabled = true) {
  const [data, setData] = useState<TeamWithMeta[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [err, setErr] = useState<Error | null>(null);

  useEffect(() => {
    if (!enabled) return;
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
            const standings = teamsRes?.groups?.[0]?.standings ?? [];

            const teams = standings.map((item: any) => ({
              id: item.team.id,
              name: item.team.name,
              logos: item.team.logos,
            }));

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

              let gender: Team["gender"] | "unknown" = "unknown";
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
                logoUrl: (t as any).logos?.small ?? null,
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
  }, [enabled]);

  return { data, loading, err };
}

// ======================================================
// 🟡 useTeams — hämtar lag för en specifik liga (med metadata)
// ======================================================
export function useTeams(leagueId: string | number | null) {
  const [data, setData] = useState<Team[]>([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<Error | null>(null);

  useEffect(() => {
    let active = true;

    setData([]);
    setErr(null);
    setLoading(false);

    if (!leagueId) {
      setData([]);
      return;
    }

    (async () => {
      setLoading(true);
      try {
        const res = await SportsApi.teamsByLeague(leagueId);
        const standings = res?.groups?.[0]?.standings ?? [];

        // ——— meta från svaret (plocka från flera möjliga fält)
        const leagueName: string | null =
          res?.league?.name ??
          res?.groups?.[0]?.name ??
          res?.competition?.name ??
          null;

        const sportName: string | null =
          res?.sport?.name ??
          res?.league?.sport?.name ??
          (res as any)?.sportName ??
          null;

        // Hjälpare: arrifiera ev. sträng -> [sträng]
        const arr = (v: any) => (Array.isArray(v) ? v : v ? [v] : []);

        // Heuristik: kön från teamClass/leagueClass och fallback från liganamn
        const genderFromLeagueName = (name?: string | null): Team["gender"] => {
          const lc = (name ?? "").toLowerCase();
          if (/dam|women/.test(lc)) return "women";
          if (/herr|men|shl|allsvenskan/.test(lc)) return "men";
          return null;
        };

        const mapClassToGender = (cls?: string | null): Team["gender"] => {
          switch (cls) {
            case "MEN": return "men";
            case "WOMEN": return "women";
            case "BOYS": return "boys";
            case "GIRLS": return "girls";
            case "MIX": return "mixed";
            default: return null;
          }
        };

        // Ev. league-level klass
        const leagueClass =
          arr(res?.league?.teamClass)[0] ??
          arr(res?.groups?.[0]?.teamClass)[0] ??
          null;

        if (standings.length > 0) {
          const parsed: Team[] = standings.map((item: any) => {
            const stat = (name: string) =>
              item.stats?.find((s: any) => s.name === name)?.value ?? "-";

            // team-level klass prioriteras över league-level
            const teamClass = arr(item?.team?.teamClass)[0] ?? null;
            const rawClass = teamClass ?? leagueClass ?? null;

            const gender =
              mapClassToGender(rawClass) ?? genderFromLeagueName(leagueName);

            return {
              id: item.team.id,
              name: item.team.name,
              position: item.position,
              logos: item.team.logos,
              gamesPlayed: stat("gp"),
              points: stat("pts"),
              goalDifference: stat("gd"),
              won: stat("w"),
              draw: stat("d"),
              loss: stat("l"),

              // 🔻 komplett metadata
              leagueId,
              leagueName,
              sportName,
              gender,
              logoUrl: item.team.logos?.small ?? null,
            };
          });

          if (active) setData(parsed);
          return;
        }

        // ——— Fallback via events om standings saknas
        const fallback = await SportsApi.leagueEvents(leagueId);

        const fbLeagueName: string | null =
          fallback?.league?.name ?? fallback?.competition?.name ?? null;

        const fbSportName: string | null =
          fallback?.sport?.name ??
          (fallback as any)?.sportName ??
          sportName ?? // ta ev. tidigare
          null;

        const fbGender =
          genderFromLeagueName(fbLeagueName) ??
          genderFromLeagueName(leagueName);

        const teams: Team[] = [];
        fallback?.events?.forEach((event: any) => {
          teams.push({
            id: event.homeTeam.id,
            name: event.homeTeam.name,
            opponent: event.visitingTeam.name,
            homeScore: event.homeTeamScore,
            awayScore: event.visitingTeamScore,
            logos: event.homeTeam.logos,

            leagueId,
            leagueName: fbLeagueName ?? leagueName ?? null,
            sportName: fbSportName,
            gender: fbGender,
            logoUrl: event.homeTeam.logos?.small ?? null,
          });
        });

        if (active) setData(teams);
      } catch (e) {
        if (active) setErr(e as Error);
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [leagueId]);

  return { data, loading, err };
}


// ======================================================
// 🔍 useFilteredTeams — filtrerar alla lag baserat på söktext
// ======================================================
export function useFilteredTeams(searchQuery: string) {
  const shouldFetch = searchQuery.trim().length > 0;
  const { data: allTeams, loading, err } = useAllTeams(shouldFetch)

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






type RoundPoint = { round: number; points: number };

export function useTeamPointsOverRounds(
  leagueId: string | number,
  teamId: string | number
) {
  const [data, setData] = useState<RoundPoint[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!leagueId || !teamId) {
      setData([]);
      return;
    }

    let cancelled = false;

    async function loadData() {
      setLoading(true);
      setError(null);

      try {

        const baseRes = await SportsApi.teamsByLeague(leagueId).catch((err) => {

          if (String(err).includes("404")) return null;
          throw err;
        });

        if (!baseRes) {
          if (!cancelled) setData([]);
          return;
        }

        const standings = baseRes?.groups?.[0]?.standings ?? [];
        if (!standings.length) {
          if (!cancelled) setData([]);
          return;
        }

        const team = standings.find(
          (s: any) => String(s.team.id) === String(teamId)
        );
        if (!team) {
          if (!cancelled) setData([]);
          return;
        }


        const gpObj = team.stats.find((s: any) => s.name === "gp");
        const totalRounds = gpObj ? Number(gpObj.value) : 0;

        if (totalRounds === 0) {
          if (!cancelled) setData([]);
          return;
        }

        const rounds: RoundPoint[] = [];


        for (let round = 1; round <= totalRounds; round++) {
          const res = await SportsApi.teamStandingsByRound(
            leagueId,
            round
          ).catch((err) => {
            if (String(err).includes("404")) return null;
            throw err;
          });

          if (!res) continue; // hoppa över om ingen data för ronden

          const standings = res?.groups?.[0]?.standings ?? [];
          const teamRound = standings.find(
            (s: any) => String(s.team.id) === String(teamId)
          );

          if (!teamRound) continue;

          const ptsObj = teamRound.stats.find((s: any) => s.name === "pts");
          const pts = ptsObj ? Number(ptsObj.value) : 0;

          rounds.push({ round, points: pts });
        }

        if (!cancelled) setData(rounds);
      } catch (e: any) {
        if (!cancelled) setError(e);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadData();

    return () => {
      cancelled = true;
    };
  }, [leagueId, teamId]);

  return { data, loading, error };
}