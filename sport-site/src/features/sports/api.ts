import { api } from "../../lib/fetcher";

/**
 * Typdefinitioner för domänobjekt
 */
export type Sport = {
  id: string | number;
  name: string;
};

export type League = {
  id: string | number;
  name: string;
  season?: string;
};

export type Team = {
  id: string | number;
  name: string;
  leagueId?: string | number;
  position?: number; // Lägg till position
};

export type Player = {
  id: string | number;
  name: string;
  team?: string | number;
  position?: string; // Lägg till position
  nationality?: string | null; // Lägg till nationalitet
  number?: number | null; // Lägg till tröjnummer
};

/**
 * SportsApi
 * Samling av typade API-anrop för sportdata
 */
export const SportsApi = {
  sports: (): Promise<Sport[]> =>
    api<Sport[]>("/sports").then((res) => res ?? []),

  leaguesBySport: (sportId: string | number): Promise<League[]> =>
    api<League[]>(`/leagues?sport=${sportId}`).then((res) => res ?? []),

  /**
   * Hämtar alla lag för en specifik liga med position i tabellen
   * @param leagueId - Ligans ID
   * @returns Promise med en lista av Team-objekt med position
   */
  teamsByLeague: (leagueId: string | number): Promise<Team[]> =>
    api<any>(`/leagues/${leagueId}/standings`).then((res) => {
      // Gå in i JSON-strukturen och hämta lag + position
      // groups[0].standings innehåller alla lag med position
      return (
        res?.groups?.[0]?.standings?.map((item: any) => ({
          id: item.team.id,
          name: item.team.name,
          position: item.position,
          logos: item.team.logos,
        })) ?? []
      );
    }),

  leagueSeasons: (leagueId: string | number): Promise<string[]> =>
    api<string[]>(`/leagues/${leagueId}/seasons`).then((res) => res ?? []),

    playersByTeam: async (teamId: string | number, leagueId?: string | number): Promise<Player[]> => {
    // 1) Försök hämta senaste säsong (om vi vet leagueId)
    let season: string | undefined;
    if (leagueId) {
      try {
        const seasons: string[] = await SportsApi.leagueSeasons(leagueId);
        // Ta första om API:t ger senast först, annars sista:
        season = seasons?.[0] ?? seasons?.at(-1) ?? undefined;
      } catch {
        // ok – kör utan season om anropet failar
      }
    }

    // 2) Bygg querystring
    const qs = new URLSearchParams();
    qs.set("team", String(teamId));
    qs.set("pageSize", "200");          // öka/lägg till pagination vid behov
    if (season) qs.set("season", season);

    // 3) Hämta spelarna
    const res = await api<any>(`/players?${qs.toString()}`);

    // 4) Plocka ut listan oavsett nyckel (players/content/etc.)
    const raw: any[] = Array.isArray(res)
      ? res
      : res?.players ?? res?.content ?? res?.items ?? [];

    // 5) Mappa till din Player-typ
    return raw.map((p: any) => ({
      id: p.id ?? p.player?.id ?? `${p.name}-${p.number ?? ""}`,
      name: p.name ?? p.player?.name ?? "Okänd spelare",
      position: p.position ?? p.player?.position ?? p.role ?? null,
      number: p.number ?? p.shirtNumber ?? p.jersey ?? null,
      nationality: p.nationality ?? p.country?.name ?? null,
    }));
  },
};
