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
};
