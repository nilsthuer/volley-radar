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

export type GermanState =
  | 'Baden-Württemberg'
  | 'Bayern'
  | 'Berlin'
  | 'Brandenburg'
  | 'Bremen'
  | 'Hamburg'
  | 'Hessen'
  | 'Mecklenburg-Vorpommern'
  | 'Niedersachsen'
  | 'Nordrhein-Westfalen'
  | 'Rheinland-Pfalz'
  | 'Saarland'
  | 'Sachsen'
  | 'Sachsen-Anhalt'
  | 'Schleswig-Holstein'
  | 'Thüringen';

export interface Tournament {
  id: string;
  title: string;
  organizer: string;
  date: string; // ISO YYYY-MM-DD (used for sorting; exact if dateConfirmed !== false)
  endDate?: string;
  dateConfirmed?: boolean;
  dateNote?: string;
  startTime: string;
  city: string;
  zip: string;
  state: GermanState;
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
  entryFeeEuro: number;
  feeNote?: string;
  maxTeams: number;
  registeredTeams?: number;
  registrationStatus: RegistrationStatus;
  registrationDeadline?: string;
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
  state: 'all' | GermanState;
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
