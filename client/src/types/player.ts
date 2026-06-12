export type Position = "GK" | "DF" | "MF" | "FW";

export interface Player {
  id: string;
  name: string;
  nation: string;
  nationCode: string;
  flag: string;
  club: string;
  position: Position;
  age: number;
  shirtNumber: number;
  caps: number;
  goals: number;
  funFact: string;
}

export interface PlayerStats {
  goalsPerCap: number;
  careerStage: "rising" | "prime" | "veteran";
}

export interface PlayerDetail extends Player {
  stats: PlayerStats;
}

export interface PlayerFilters {
  nation: string;
  position: string;
  q: string;
  sort: string;
}
