import { api } from "../../lib/fetcher";
import type { Player } from "./types/players";
import type { Team } from "./types/teams";
import type { League } from "./types/leagues";
import type { Sport } from "./types/sports";
import type { EventItem } from "./types/event-item";
/**
 * Typdefinitioner för domänobjekt
 */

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

  teamsByLeague: async (leagueId: string | number) => {
  return await api<any>(`/leagues/${leagueId}/standings`);
},
leagueEvents: async (leagueId: string | number) => {
  return await api<any>(`/leagues/${leagueId}/events`);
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
