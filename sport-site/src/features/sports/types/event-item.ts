export type EventItem = {
  id: number;
  startDate: string;   
  homeTeamScore?: number | null;
  visitingTeamScore?: number | null;
  status?: "SCHEDULED" | "ONGOING" | "FINISHED" | string;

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
  league?: { id: string | number; name: string }
};