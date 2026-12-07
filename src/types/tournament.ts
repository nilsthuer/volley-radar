export type Surface = 'halle' | 'beach-outdoor' | 'beach-indoor' | 'rasen';

export type Category = 'mixed' | 'damen' | 'herren' | 'jugend' | 'senioren';

export type Format = '6v6' | '4v4' | '3v3' | '2v2';

export type Level = 'hobby' | 'ambitioniert' | 'verband';

export type RegistrationStatus =
  | 'open'
  | 'few_spots'
  | 'waitlist'
  | 'full'
  | 'announced';

export interface Tournament {
  id: string;
  title: string;
  organizer: string;
  date: string; // ISO YYYY-MM-DD (used for sorting; exact if dateConfirmed !== false)
  endDate?: string; // optional multi-day tournament
  dateConfirmed?: boolean; // true = exact confirmed date; false = recurring annual estimate
  dateNote?: string; // e.g. "ca. Juni 2027 (jährlich)"
  startTime: string; // e.g. "09:30" or "tba"
  city: string;
  zip: string;
  state: string; // e.g. "Thüringen"
  venue: string;
  address: string;
  lat: number;
  lng: number;
  surface: Surface;
  category: Category;
  format: Format;
  level: Level;
  levelDetails: string;
  licenseRequired: boolean;
  licenseNote: string;
  genderRule?: string;
  ageRule?: string;
  entryFeeEuro: number; // 0 if unknown/tba (paired with feeNote)
  feeNote?: string;
  maxTeams: number;
  registeredTeams?: number;
  registrationStatus: RegistrationStatus;
  registrationDeadline?: string; // ISO YYYY-MM-DD or text
  registrationUrl: string;
  contactEmail?: string;
  sourceName: string;
  description: string;
  highlights: string[];
  refereeRule: string;
  catering: string;
  featured?: boolean;
  userSubmitted?: boolean;
}

export interface TournamentReminder {
  id: string;
  tournamentId: string;
  tournamentTitle: string;
  email: string;
  notified: boolean;
  createdAt: string;
}

export interface TournamentAlert {
  id: string;
  email: string;
  city: string;
  radiusKm: number;
  surfaces: Surface[];
  categories: Category[];
  onlyNoLicense: boolean;
  createdAt: string;
}

export interface FilterState {
  query: string;
  state: 'all' | 'Thüringen' | 'Sachsen';
  originCity: string;
  radiusKm: number;
  surface: Surface | 'all';
  category: Category | 'all';
  format: Format | 'all';
  level: Level | 'all';
  onlyNoLicense: boolean;
  onlyOpen: boolean;
  onlyConfirmedDates: boolean;
  sortBy: 'date' | 'distance' | 'fee';
}
