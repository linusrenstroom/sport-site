export type League = {
  id: string | number;
  name: string;
  season?: string;
  standings: boolean;

  teamClass?: "MEN" | "WOMEN" | "BOYS" | "GIRLS" | "MIX" | string;
  teamClassId?: number;

  sport?: {
    id: number;
    slug: string;
    name: string;
  };
};
