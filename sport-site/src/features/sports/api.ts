import { api } from "../../lib/fetcher";
import type { Player } from "./types/players";
import type { Team } from "./types/teams";
import type { League } from "./types/leagues";
import type { Sport } from "./types/sports";
import type { EventItem } from "./types/event-item";

/**
 * Hjälpfunktion som anropar rätt endpoint för spelare (poäng, mål, assist, osv.)
 * Används för att skapa DRY anrop för spelar statistik
 */
function fetchLeaders(
  leagueId: string | number,
  type: "point" | "assist" | "scoring" | "booking" | "send-off",
  limit = 300
): Promise<any[]> {
  const endpoint = `${type}-leaders`;
  return api<any>(`/leagues/${leagueId}/${endpoint}?limit=${limit}`)
    .then(res => res?.playerStats ?? []);
}

export const SportsApi = {
  sports: (): Promise<Sport[]> =>
    api<Sport[]>("/sports").then(res => res ?? []),

  leaguesBySport: (sportId: string | number): Promise<League[]> =>
    api<League[]>(`/leagues?sport=${sportId}`).then(res => res ?? []),

  teamsByLeague: (leagueId: string | number) =>
    api<any>(`/leagues/${leagueId}/standings`),

  leagueEvents: (leagueId: string | number) =>
    api<any>(`/leagues/${leagueId}/events`),

  leagueSeasons: (leagueId: string | number): Promise<string[]> =>
    api<string[]>(`/leagues/${leagueId}/seasons`).then(res => res ?? []),

  events: (leagueId: string | number, limit = 1000) =>
    api<any>(`/leagues/${leagueId}/events?limit=${limit}`)
      .then(res => res?.events ?? []),

  pointLeadersByLeague: (leagueId: string | number) =>
    fetchLeaders(leagueId, "point"),

  assistLeadersByLeague: (leagueId: string | number) =>
    fetchLeaders(leagueId, "assist"),

  goalLeadersByLeague: (leagueId: string | number) =>
    fetchLeaders(leagueId, "scoring"),

  bookingLeadersByLeague: (leagueId: string | number) =>
    fetchLeaders(leagueId, "booking"),

  sendOffLeadersByLeague: (leagueId: string | number) =>
    fetchLeaders(leagueId, "send-off"),

  eventById: (eventId: string | number) =>
    api<any>(`/events/${eventId}?fields=all,odds`)
      .then(res => res?.event ?? null),


      teamStandingsByRound: (leagueId: string | number, round: number) =>
    api<any>(
      `/leagues/${leagueId}/standings?sort=stats.pts&statsType=OVERALL&type=TOTAL&size=LARGE&round=${round}`
    ),
};
