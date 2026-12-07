export interface LiveCheckEntry {
  url: string;
  reachable: boolean;
  httpStatus: number;
  foundDates2027: string[];
  detectedStatus: 'open' | 'few_spots' | 'waitlist' | 'full' | null;
  spotsHint: string | null;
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
