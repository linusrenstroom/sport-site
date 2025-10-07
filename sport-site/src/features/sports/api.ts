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
};

/**
 * SportsApi
 * Samling av typade API-anrop för sportdata
 */
export const SportsApi = {
  /**
   * Hämtar alla sporter
   * @returns Promise med en lista av Sport-objekt
   */
  sports: (): Promise<Sport[]> =>
  api<Sport[]>("/sports").then((res) => res ?? []),

  /**
   * Hämtar alla ligor för en specifik sport
   * @param sportId - Sportens ID
   * @returns Promise med en lista av League-objekt
   */
 leaguesBySport: (sportId: string | number): Promise<League[]> =>
  api<League[]>(`/leagues?sport=${sportId}`).then((res) => res ?? []),

  /**
   * Hämtar alla lag för en specifik liga
   * @param leagueId - Ligans ID
   * @returns Promise med en lista av Team-objekt
   */
teamsByLeague: (leagueId: string | number): Promise<Team[]> =>
  api<Team[]>(`/leagues/${leagueId}/teams`).then((res) => res ?? []),

  /**
   * Hämtar tillgängliga säsonger för en specifik liga
   * @param leagueId - Ligans ID
   * @returns Promise med en lista av säsongsnamn (t.ex. ["2024/2025", "2023/2024"])
   */
leagueSeasons: (leagueId: string | number): Promise<string[]> =>
  api<string[]>(`/leagues/${leagueId}/seasons`).then((res) => res ?? []),
};
