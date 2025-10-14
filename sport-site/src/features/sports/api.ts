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
  standings: boolean;
};

export type Team = {
  id: string | number;
  name: string;
  leagueId?: string | number;
  position?: number; 
  opponent?: string;          // ⬅️ Nytt fält: motståndarlag
  logos?: { small?: string };
  homeScore?: number;          // ⬅️ Nytt fält: lagets poäng
  awayScore?: number;          // ⬅️ Nytt fält: motståndarens poäng
};

export async function inspectLeague(leagueId: string | number) {
  try {
    const matches = await api<any>(`/leagues/${leagueId}/matches`);
    console.log("Matches response:", matches);
  } catch (error) {
    console.error("Fel vid API-anrop:", error);
  }
}

/**
 * SportsApi
 */
export const SportsApi = {
  sports: (): Promise<Sport[]> =>
    api<Sport[]>("/sports").then((res) => res ?? []),

  leaguesBySport: (sportId: string | number): Promise<League[]> =>
    api<League[]>(`/leagues?sport=${sportId}`).then((res) => res ?? []),

  teamsByLeague: async (leagueId: string | number): Promise<Team[]> => {
    try {
      const res = await api<any>(`/leagues/${leagueId}/standings`);
      const standings = res?.groups?.[0]?.standings;
      if (standings && standings.length > 0) {
        return standings.map((item: any) => ({
          id: item.team.id,
          name: item.team.name,
          position: item.position,
          logos: item.team.logos,
        }));
      }
    } catch (err) {
      // ignorera 404
    }

    // fallback: hämta events och skapa matcher med resultat
    const eventsRes = await api<any>(`/leagues/${leagueId}/events`);
    const teams: Team[] = [];

    eventsRes?.events?.forEach((event: any) => {
      // Hemlag
      teams.push({
        id: event.homeTeam.id,
        name: event.homeTeam.name,
        opponent: event.visitingTeam.name,
        homeScore: event.homeTeamScore,       // ⬅️ lägg poäng
        awayScore: event.visitingTeamScore,   // ⬅️ lägg poäng
      });
      // Bortalag
   
    });

    return teams;
  },

  leagueSeasons: (leagueId: string | number): Promise<string[]> =>
    api<string[]>(`/leagues/${leagueId}/seasons`).then((res) => res ?? []),

   
};
