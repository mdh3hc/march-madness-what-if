export interface Team {
  id: string;
  name: string;
  abbreviation: string;
  seed: number;
  region: string;
}

// One of the 63 bracket games
export interface BracketGame {
  slotId: number;        // 1-63, unique position in bracket
  round: number;         // 1-6
  region: string;        // 'east' | 'west' | 'south' | 'midwest' | 'final4' | 'championship'
  // For round 1: these are team IDs directly
  // For round 2+: these come from the winners of feeder slots
  topTeamId: string | null;   // null = TBD (derived from feeder)
  bottomTeamId: string | null;
  feederTopSlot: number | null;    // which prior slot's winner fills top
  feederBottomSlot: number | null; // which prior slot's winner fills bottom
  actualWinnerId: string | null;
  date: string;
  eventId: string;  // ESPN event ID
}

export interface EntryPick {
  slotId: number;
  teamId: string;
}

export interface Entry {
  id: string;
  name: string;
  ownerName: string;
  currentRank: number;
  currentScore: number;
  maxPossibleScore: number;
  picks: EntryPick[];  // empty until loaded
  picksLoaded: boolean;
}

export interface Group {
  id: string;
  name: string;
  entries: Entry[];
}

export interface EspnCredentials {
  espnS2: string;
  swid: string;
}

// For hypothetical scoring
export interface ProjectedEntry extends Entry {
  projectedScore: number;
  projectedMaxPossible: number;
  projectedRank: number;
  rankChange: number; // positive = moved up, negative = moved down
  additionalPoints: number;
}
