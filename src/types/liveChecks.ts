export interface LiveCheckEntry {
  url: string;
  reachable: boolean;
  httpStatus: number;
  foundDates2027: string[];
  foundFutureDates?: string[];
  suggestedDate?: string | null;
  detectedStatus: 'open' | 'few_spots' | 'waitlist' | 'full' | null;
  detectedRegisteredTeams?: number | null;
  detectedMaxTeams?: number | null;
  spotsHint: string | null;
  sharedPortal?: boolean;
  contentHash: string | null;
  pageChanged: boolean;
  checkedAt: string;
}

export interface LiveChecksReport {
  checkedAt: string | null;
  totalTournaments: number;
  uniqueSources: number;
  reachableSources: number;
  changedCount: number;
  results: Record<string, LiveCheckEntry>;
}
