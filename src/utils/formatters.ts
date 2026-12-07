import type {
  Category,
  Level,
  RegistrationStatus,
  Surface,
  Tournament,
} from '../types/tournament';

export const SURFACE_LABELS: Record<Surface, string> = {
  halle: 'Halle',
  'beach-outdoor': 'Beach (Outdoor)',
  'beach-indoor': 'Indoor-Beach',
  rasen: 'Rasen',
};

export const SURFACE_SHORT: Record<Surface, string> = {
  halle: 'Halle',
  'beach-outdoor': 'Beach',
  'beach-indoor': 'Sand-Halle',
  rasen: 'Rasen',
};

export const CATEGORY_LABELS: Record<Category, string> = {
  mixed: 'Mixed',
  damen: 'Damen',
  herren: 'Herren',
  jugend: 'Jugend',
  senioren: 'Senioren',
};

export const LEVEL_LABELS: Record<Level, string> = {
  hobby: 'Hobby & Freizeit',
  ambitioniert: 'Ambitioniert',
  verband: 'Verband & Liga',
};

export const STATUS_CONFIG: Record<
  RegistrationStatus,
  { label: string; badgeClass: string; dotClass: string }
> = {
  open: {
    label: 'Anmeldung offen',
    badgeClass: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20',
    dotClass: 'bg-emerald-500',
  },
  few_spots: {
    label: 'Wenige Plätze / Frist läuft',
    badgeClass: 'bg-amber-50 text-amber-800 ring-1 ring-amber-600/25',
    dotClass: 'bg-amber-500',
  },
  waitlist: {
    label: 'Warteliste / Kurzfristig',
    badgeClass: 'bg-orange-50 text-orange-800 ring-1 ring-orange-600/25',
    dotClass: 'bg-orange-500',
  },
  full: {
    label: 'Ausgebucht',
    badgeClass: 'bg-slate-100 text-slate-600 ring-1 ring-slate-300',
    dotClass: 'bg-slate-400',
  },
  announced: {
    label: 'Jährlich · Termin folgt',
    badgeClass: 'bg-sky-50 text-sky-700 ring-1 ring-sky-600/20',
    dotClass: 'bg-sky-500',
  },
};

export const SURFACE_BADGE_CLASS: Record<Surface, string> = {
  halle: 'bg-slate-100 text-slate-800',
  'beach-outdoor': 'bg-teal-50 text-teal-800',
  'beach-indoor': 'bg-cyan-50 text-cyan-800',
  rasen: 'bg-lime-50 text-lime-800',
};

export function formatDateDE(isoDate: string): string {
  const [year, month, day] = isoDate.split('-').map(Number);
  if (!year || !month || !day) return isoDate;
  const date = new Date(year, month - 1, day);
  return new Intl.DateTimeFormat('de-DE', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatDateShortDE(isoDate: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate;
  const [year, month, day] = isoDate.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return new Intl.DateTimeFormat('de-DE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
}

export function formatDateRangeDE(start: string, end?: string): string {
  if (!end || end === start) return formatDateDE(start);
  const [y1, m1, d1] = start.split('-').map(Number);
  const [y2, m2, d2] = end.split('-').map(Number);
  const s = new Date(y1, m1 - 1, d1);
  const e = new Date(y2, m2 - 1, d2);
  const startStr = new Intl.DateTimeFormat('de-DE', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
  }).format(s);
  const endStr = new Intl.DateTimeFormat('de-DE', {
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(e);
  return `${startStr} – ${endStr}`;
}

export function formatTournamentDate(t: Tournament): string {
  if (t.dateConfirmed === false && t.dateNote) {
    return t.dateNote;
  }
  return formatDateRangeDE(t.date, t.endDate);
}
