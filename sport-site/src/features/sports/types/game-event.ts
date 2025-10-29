export type GameEvent = {
  id: number;
  status: "SCHEDULED" | "ONGOING" | "FINISHED" | string;
  startDate: string;
  finishedTimeStatus?: string;
  round?: number;
  liveScore?: boolean;
  neutralGround?: boolean;

  league: {
    id: number;
    name: string;
    level?: string;
  };

  homeTeam: {
    id: number;
    name: string;
    shortName?: string;
    articleName?: string;
    logo?: string;
    score?: number;
    points?: number;
  };

  visitingTeam: {
    id: number;
    name: string;
    shortName?: string;
    articleName?: string;
    logo?: string;
    score?: number;
    points?: number;
  };

  homeTeamScore?: number;
  visitingTeamScore?: number;
  homeTeamPoints?: number;
  visitingTeamPoints?: number;

  facts?: {
    arena?: {
      id?: number;
      name?: string;
      city?: string;
      capacity?: number;
    };
    spectators?: number;
  };

  //Info för händelse schema
  gameEvents?: {
    minute: number;
    type: string;
    level?: string;
    count?: number;
    homeTeamScore?: number;
    visitingTeamScore?: number;

    player?: {
      id?: string | number;
      name?: string;
    };

    inPlayer?: {
      name?: string;
    }

    outPlayer?: {
      name?: string;
    }

    assistingPlayers?: {
      id?: string | number;
      name?: string;
    }[];

    team?: {
      id: number;
      name: string;
      shortName?: string;
      articleName?: string;
      logo?: string;
      sport?: {
        id?: number;
        name?: string;
        slug?: string;
      };
    };
  }[];

  //Statistik för matchen
  statistics?: {

    ballPossession?: {
      homeTeam?: number
      visitingTeam?: number
    }

    shotsOnGoal?: {
      homeTeam?: number
      visitingTeam?: number
    }

    freeKicks?: {
      homeTeam?: number
      visitingTeam?: number
    }

    cornerKicks?: {
      homeTeam?: number
      visitingTeam?: number
    }

    offsides?: {
      homeTeam?: number
      visitingTeam?: number
    }

    goalkeeperSaves?: {
      homeTeam?: number
      visitingTeam?: number
    }

    fouls?: {
      homeTeam?: number
      visitingTeam?: number
    }


  }

  periodResults?: {
    homeScore: number;
    visitingScore: number;
    type: string;
  }[];

  highestPossibleTeamPoints?: number;
  pointsFactor?: number;
};
