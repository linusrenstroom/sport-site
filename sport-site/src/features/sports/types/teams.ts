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
  sportName?: string | number;
  gender?: string;
  seasonName?: string;
};