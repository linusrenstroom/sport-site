export type Team = {
  id: string | number;
  name: string;

  leagueId?: string | number | null;
  leagueName?: string | null;
  sportName?: string | null;
  seasonName?: string;

  position?: number;
  gamesPlayed?: string | number;
  points?: string | number;
  goalDifference?: string | number;
  won?: string | number;
  draw?: string | number;
  loss?: string | number;

  logos?: { small?: string | null };
  logoUrl?: string | null;
  opponent?: string;
  homeScore?: number;
  awayScore?: number;

  gender?: "men" | "women" | "boys" | "girls" | "mixed" | "unknown" | null;
};
