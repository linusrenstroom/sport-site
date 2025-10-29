// types/teams.ts
export type Team = {
  id: string | number;
  name: string;

  // --- Grundläggande kopplingar ---
  leagueId?: string | number | null;
  leagueName?: string | null;     // 🧩 Nytt
  sportName?: string | null;      // ändrad till string | null för konsekvens
  seasonName?: string;

  // --- Tabell och statistik ---
  position?: number;
  gamesPlayed?: string | number;
  points?: string | number;
  goalDifference?: string | number;
  won?: string | number;
  draw?: string | number;
  loss?: string | number;

  // --- Logotyper ---
  logos?: { small?: string | null };
  logoUrl?: string | null;        // 🧩 Nytt – används av TeamList/TeamPage

  // --- Matchinfo (för slutspel/events) ---
  opponent?: string;
  homeScore?: number;
  awayScore?: number;

  // --- Metadata ---
  gender?: "men" | "women" | "boys" | "girls" | "mixed" | "unknown" | null; // 🔒 tydligare typ
};
