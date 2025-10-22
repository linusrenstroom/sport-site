// src/types/sports.ts (eller src/types/index.ts)

export type Player = {
  /** Unikt ID från API:t */
  id: string | number;

  /** Spelarens namn */
  name: string;

  /** Antal poäng / assists / mål / kort beroende på vald typ */
  count: number;

  /** Tröjnummer (om tillgängligt) */
  number?: string | number;

  /** Spelarens position (t.ex. "Forward", "Back", etc.) */
  position?: string;

  /** Nationalitet (t.ex. "SWE", "FIN") */
  nationality?: string;

  /** Antal spelade matcher */
  gamesPlayed?: string | number;

  /** Laginformation */
  team: {
    id: number;
    name?: string;
    logos?: {
      small?: string;
    };
  };
};
