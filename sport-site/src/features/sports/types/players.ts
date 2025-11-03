export type Player = {
  id: string | number;
  name: string;
  count: number;
  number?: string | number;
  position?: string;
  nationality?: string;
  gamesPlayed?: string | number;
  
  team: {
    id: number;
    name?: string;
    logos?: {
      small?: string;
    };
  };
};
