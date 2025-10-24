import { api } from "../../lib/fetcher";
import type { Player } from "./types/players";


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
  standings?: boolean;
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
  gamesPlayed?: string | number;
  points?: string | number;
  goalDifference?: string | number;
  won?: string | number;
  draw?: string | number;
  loss?: string | number;
};

export type EventItem = {
  id: number;
  startDate: string;
  homeTeamScore?: number | null;
  visitingTeamScore?: number | null;

  visitingTeam?: {
    id?: number;
    name?: string;
    logos?: {
      small?: string;
      [size: string]: string | undefined;
    };
  };

  homeTeam?: {
    id?: number;
    name?: string;
    logos?: { small?: string };
  };
};





export async function inspectLeague(leagueId: string | number) {
  try {
    const matches = await api<any>(`/leagues/${leagueId}/matches`);
    console.log("Matches response:", matches);
  } catch (error) {
    console.error("Fel vid API-anrop:", error);
  }
}
//Funktion som hämtar "ledare" eller rättare sagt de som toppar kategorierna som "type" visar
async function fetchLeaders(
  leagueId: string | number,
  type: "point" | "assist" | "scoring" | "booking" | "send-off",
  limit: number = 300
): Promise<Player[]> {
  try {
    
    const endpoint =   `${type}-leaders`;

    const res = await api<any>(`/leagues/${leagueId}/${endpoint}?limit=${limit}`);
    const stats = res?.playerStats ?? [];

    const normalizeName = (name: string) => //Denna var väsentlig då api kunde tillexempel innehålla Nicklas BäckstrÖm samt Nicklas BäckstrOm
      name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

    const merged: Record<string, Player> = {};

    stats.forEach((p: any) => {
      const key = normalizeName(p.name);

      
      const gamesPlayed = p.gamesPlayed ?? p.stats?.gamesPlayed ?? null;

      if (merged[key]) {
        merged[key].count += p.count ?? 0;
        
        if (gamesPlayed && (!merged[key].gamesPlayed || gamesPlayed > merged[key].gamesPlayed)) {
          merged[key].gamesPlayed = gamesPlayed;
        }
      } else {
        merged[key] = {
          id: p.id,
          name: p.name,
          count: p.count ?? 0,
          gamesPlayed: gamesPlayed,
          team: {
            id: p.team?.id,
            name: p.team?.name,
            logos: p.team?.logos,
          },
        };
      }
    });

    return Object.values(merged);
  } catch (err) {
    console.error(`Fel vid hämtning av ${type}-leaders:`, err);
    return [];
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
        return standings.map((item: any) => {
          const stats = item.stats || [];
          const gp = stats.find((s: any) => s.name === "gp")?.value ?? "-";
          const pts = stats.find((s: any) => s.name === "pts")?.value ?? "-";
          const gd = stats.find((s: any) => s.name === "gd")?.value ?? "-";
          const w = stats.find((s: any) => s.name === "w")?.value ?? "-";

          const d = stats.find((s: any) => s.name === "d")?.value ?? "-";
          const l = stats.find((s: any) => s.name === "l")?.value ?? "-";


          return {
            id: item.team.id,
            name: item.team.name,
            position: item.position,
            logos: item.team.logos,
            gamesPlayed: gp,
            points: pts,
            goalDifference: gd,
            won: w,
            draw: d,
            loss: l,
          };
        });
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

  events: async (leagueId: string | number, limit: number = 1000) => {
     
    const res = await api<any>(`/leagues/${leagueId}/events?limit=${limit}`);
    return res?.events ?? []; // <-- returnera alltid en array
  },
   
  
  pointLeadersByLeague: (leagueId: string | number) =>
    fetchLeaders(leagueId, "point"),

  assistLeadersByLeague: (leagueId: string | number) =>
    fetchLeaders(leagueId, "assist"),

  goalLeadersByLeague: (leagueId: string | number) =>
    fetchLeaders(leagueId, "scoring"),

  bookingLeadersByLeague: (leagueId: string | number) =>
    fetchLeaders(leagueId, "booking" ),

  sendOffLeadersByLeague: (leagueId: string | number) =>
    fetchLeaders(leagueId, "send-off"),

//Anrop som hämtar allt från endpointen /events/${eventid}
eventById: async (eventId: string | number) => {
    try {
      const res = await api<any>(`/events/${eventId}?fields=all,odds`);
      return res?.event ?? null;
    } catch (err) {
      console.error(`Fel vid hämtning av event ${eventId}:`, err);
      return null;
    }
  },


};
