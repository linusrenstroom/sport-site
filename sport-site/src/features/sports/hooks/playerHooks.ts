import { useEffect, useState } from "react";
import { SportsApi } from "../api";
import type { Player } from "../types/players";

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
        const rawPlayers = await fetchFn(leagueId);
        if (!live) return;

        const normalizeName = (name: string) =>
          name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

        const merged: Record<string, Player> = {};

        rawPlayers.forEach((p: any) => {
          const key = normalizeName(p.name);
          const gamesPlayed = p.gamesPlayed ?? p.stats?.gamesPlayed ?? null;

          if (merged[key]) {
            merged[key].count += p.count ?? 0;
            if (
              gamesPlayed &&
              (!merged[key].gamesPlayed || gamesPlayed > merged[key].gamesPlayed)
            ) {
              merged[key].gamesPlayed = gamesPlayed;
            }
          } else {
            merged[key] = {
              id: p.id,
              name: p.name,
              count: p.count ?? 0,
              gamesPlayed,
              team: {
                id: p.team?.id,
                name: p.team?.name,
                logos: p.team?.logos,
              },
            };
          }
        });

        const allPlayers = Object.values(merged);

        const teamPlayers = allPlayers.filter(
          (p: any) => String(p.team?.id) === String(teamId)
        );

        setData(teamPlayers);
      } catch (e: any) {
        // 🟡 Ny del: hantera specifikt API-fel om kortdata saknas
        if (
          typeof e.message === "string" &&
          e.message.includes("No access to data for cards")
        ) {
          console.warn("⚠️ Ingen kortstatistik tillgänglig för denna liga.");
          if (live) setData([]); 
        } else {
          if (live) setErr(e as Error); 
        }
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
