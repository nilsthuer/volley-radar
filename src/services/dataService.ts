import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type {
  Tournament,
  TournamentAlert,
  TournamentReminder,
} from '../types/tournament';

const KEYS = {
  userTournaments: 'volleyradar_user_tournaments_v2',
  pendingTournaments: 'volleyradar_pending_tournaments_v1',
  dateOverrides: 'volleyradar_date_overrides_v1',
  reminders: 'volleyradar_reminders_v1',
  alerts: 'volleyradar_alerts_v2',
};

export interface VerifyTournamentResult {
  ok: boolean;
  reachable: boolean;
  httpStatus: number;
  score: number;
  autoApproved: boolean;
  reasons: string[];
  warnings: string[];
  extracted: {
    pageTitle: string | null;
    foundDates: string[];
    detectedSurface: Tournament['surface'] | null;
    detectedCategory: Tournament['category'] | null;
    detectedFeeEuro: number | null;
    contactEmail: string | null;
    detectedStatus: 'open' | 'few_spots' | 'waitlist' | 'full' | null;
  };
}

export async function verifyTournamentUrl(payload: {
  url: string;
  title?: string;
  organizer?: string;
  city?: string;
  date?: string;
}): Promise<VerifyTournamentResult> {
  try {
    const res = await fetch('/api/verify-tournament', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    return (await res.json()) as VerifyTournamentResult;
  } catch {
    return {
      ok: false,
      reachable: false,
      httpStatus: 0,
      score: 0,
      autoApproved: false,
      reasons: [],
      warnings: [
        'Automatischer Prüf-Service aktuell nicht erreichbar (im lokalen Dev-Modus ohne Vercel-API) – Turnier wird zur manuellen Freigabe vorgemerkt.',
      ],
      extracted: {
        pageTitle: null,
        foundDates: [],
        detectedSurface: null,
        detectedCategory: null,
        detectedFeeEuro: null,
        contactEmail: null,
        detectedStatus: null,
      },
    };
  }
}

export interface DateOverride {
  date: string;
  endDate?: string;
  startTime?: string;
  dateConfirmed: boolean;
  registrationStatus: Tournament['registrationStatus'];
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

function mapDbRowToTournament(row: Record<string, unknown>): Tournament {
  return {
    id: String(row.id),
    title: String(row.title),
    organizer: String(row.organizer),
    date: String(row.date),
    endDate: row.end_date ? String(row.end_date) : undefined,
    dateConfirmed: Boolean(row.date_confirmed),
    dateNote: row.date_note ? String(row.date_note) : undefined,
    startTime: String(row.start_time || '09:30'),
    city: String(row.city),
    zip: String(row.zip),
    state: (row.state ? String(row.state) : 'Thüringen') as Tournament['state'],
    venue: String(row.venue),
    address: String(row.address),
    lat: Number(row.lat),
    lng: Number(row.lng),
    surface: row.surface as Tournament['surface'],
    category: row.category as Tournament['category'],
    format: row.format as Tournament['format'],
    level: row.level as Tournament['level'],
    levelDetails: String(row.level_details || ''),
    licenseRequired: Boolean(row.license_required),
    licenseNote: String(row.license_note || ''),
    genderRule: row.gender_rule ? String(row.gender_rule) : undefined,
    ageRule: row.age_rule ? String(row.age_rule) : undefined,
    entryFeeEuro: Number(row.entry_fee_euro || 0),
    feeNote: row.fee_note ? String(row.fee_note) : undefined,
    maxTeams: Number(row.max_teams || 16),
    registeredTeams:
      typeof row.registered_teams === 'number' ? row.registered_teams : undefined,
    registrationStatus: row.registration_status as Tournament['registrationStatus'],
    registrationDeadline: row.registration_deadline
      ? String(row.registration_deadline)
      : undefined,
    registrationUrl: String(row.registration_url || 'https://www.tv-v.de'),
    contactEmail: row.contact_email ? String(row.contact_email) : undefined,
    sourceName: String(row.source_name || 'Direkt gemeldet'),
    description: String(row.description || ''),
    highlights: Array.isArray(row.highlights)
      ? row.highlights.map(String)
      : [],
    refereeRule: String(row.referee_rule || 'Nach Spielplan'),
    catering: String(row.catering || 'Infos beim Veranstalter'),
    featured: Boolean(row.featured),
    userSubmitted: true,
  };
}

export async function loadSubmittedTournaments(): Promise<Tournament[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('tournaments')
      .select('*')
      .eq('approved', true)
      .order('created_at', { ascending: false });

    if (!error && data) {
      return data.map((r) => mapDbRowToTournament(r as Record<string, unknown>));
    }
  }
  return readJson<Tournament[]>(KEYS.userTournaments, []);
}

export function loadPendingSubmissions(): Tournament[] {
  return readJson<Tournament[]>(KEYS.pendingTournaments, []);
}

export async function submitTournament(
  tournament: Tournament,
  approved = true
): Promise<{
  savedToCloud: boolean;
  approved: boolean;
}> {
  if (approved) {
    const current = readJson<Tournament[]>(KEYS.userTournaments, []);
    writeJson(KEYS.userTournaments, [tournament, ...current]);
  } else {
    const pending = readJson<Tournament[]>(KEYS.pendingTournaments, []);
    writeJson(KEYS.pendingTournaments, [tournament, ...pending]);
  }

  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('tournaments').insert({
      id: tournament.id,
      title: tournament.title,
      organizer: tournament.organizer,
      date: tournament.date,
      end_date: tournament.endDate ?? null,
      date_confirmed: tournament.dateConfirmed ?? true,
      date_note: tournament.dateNote ?? null,
      start_time: tournament.startTime,
      city: tournament.city,
      zip: tournament.zip,
      state: tournament.state,
      venue: tournament.venue,
      address: tournament.address,
      lat: tournament.lat,
      lng: tournament.lng,
      surface: tournament.surface,
      category: tournament.category,
      format: tournament.format,
      level: tournament.level,
      level_details: tournament.levelDetails,
      license_required: tournament.licenseRequired,
      license_note: tournament.licenseNote,
      gender_rule: tournament.genderRule ?? null,
      age_rule: tournament.ageRule ?? null,
      entry_fee_euro: tournament.entryFeeEuro,
      fee_note: tournament.feeNote ?? null,
      max_teams: tournament.maxTeams,
      registered_teams: tournament.registeredTeams ?? null,
      registration_status: tournament.registrationStatus,
      registration_deadline: tournament.registrationDeadline ?? null,
      registration_url: tournament.registrationUrl,
      contact_email: tournament.contactEmail ?? null,
      source_name: tournament.sourceName,
      description: tournament.description,
      highlights: tournament.highlights,
      referee_rule: tournament.refereeRule,
      catering: tournament.catering,
      featured: Boolean(tournament.featured),
      approved,
    });
    return { savedToCloud: !error, approved };
  }

  return { savedToCloud: false, approved };
}

export function approvePendingSubmission(id: string): {
  pending: Tournament[];
  approvedItem: Tournament | null;
} {
  const pending = readJson<Tournament[]>(KEYS.pendingTournaments, []);
  const found = pending.find((t) => t.id === id) ?? null;
  const nextPending = pending.filter((t) => t.id !== id);
  writeJson(KEYS.pendingTournaments, nextPending);
  if (found) {
    const current = readJson<Tournament[]>(KEYS.userTournaments, []);
    writeJson(KEYS.userTournaments, [found, ...current]);
  }
  return { pending: nextPending, approvedItem: found };
}

export function rejectPendingSubmission(id: string): Tournament[] {
  const nextPending = readJson<Tournament[]>(KEYS.pendingTournaments, []).filter(
    (t) => t.id !== id
  );
  writeJson(KEYS.pendingTournaments, nextPending);
  return nextPending;
}

export function deleteLocalSubmittedTournament(id: string): Tournament[] {
  const next = readJson<Tournament[]>(KEYS.userTournaments, []).filter(
    (t) => t.id !== id
  );
  writeJson(KEYS.userTournaments, next);
  return next;
}

export function loadDateOverrides(): Record<string, DateOverride> {
  return readJson<Record<string, DateOverride>>(KEYS.dateOverrides, {});
}

export function saveDateOverride(
  tournamentId: string,
  override: DateOverride
): Record<string, DateOverride> {
  const current = loadDateOverrides();
  const next = { ...current, [tournamentId]: override };
  writeJson(KEYS.dateOverrides, next);
  return next;
}

export async function loadReminders(): Promise<TournamentReminder[]> {
  return readJson<TournamentReminder[]>(KEYS.reminders, []);
}

export async function addTournamentReminder(
  tournamentId: string,
  tournamentTitle: string,
  email: string
): Promise<{ reminder: TournamentReminder; savedToCloud: boolean; duplicate: boolean }> {
  const normalizedEmail = email.trim().toLowerCase();
  const existing = readJson<TournamentReminder[]>(KEYS.reminders, []);
  const dup = existing.find(
    (r) =>
      r.tournamentId === tournamentId &&
      r.email.toLowerCase() === normalizedEmail
  );
  if (dup) {
    return { reminder: dup, savedToCloud: false, duplicate: true };
  }

  const reminder: TournamentReminder = {
    id: `rem-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    tournamentId,
    tournamentTitle,
    email: normalizedEmail,
    notified: false,
    createdAt: new Date().toISOString(),
  };

  writeJson(KEYS.reminders, [reminder, ...existing]);

  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('tournament_reminders').insert({
      tournament_id: tournamentId,
      tournament_title: tournamentTitle,
      email: normalizedEmail,
      notified: false,
    });
    return { reminder, savedToCloud: !error, duplicate: false };
  }

  return { reminder, savedToCloud: false, duplicate: false };
}

export function markRemindersNotified(tournamentId: string): TournamentReminder[] {
  const next = readJson<TournamentReminder[]>(KEYS.reminders, []).map((r) =>
    r.tournamentId === tournamentId ? { ...r, notified: true } : r
  );
  writeJson(KEYS.reminders, next);
  return next;
}

export function deleteReminder(id: string): TournamentReminder[] {
  const next = readJson<TournamentReminder[]>(KEYS.reminders, []).filter(
    (r) => r.id !== id
  );
  writeJson(KEYS.reminders, next);
  return next;
}

export function loadAlerts(): TournamentAlert[] {
  return readJson<TournamentAlert[]>(KEYS.alerts, []);
}

export async function addRegionalAlert(
  alert: TournamentAlert
): Promise<{ savedToCloud: boolean }> {
  const current = loadAlerts();
  writeJson(KEYS.alerts, [alert, ...current]);

  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('regional_alerts').insert({
      email: alert.email,
      city: alert.city,
      radius_km: alert.radiusKm,
      surfaces: alert.surfaces,
      categories: alert.categories,
      only_no_license: alert.onlyNoLicense,
    });
    return { savedToCloud: !error };
  }

  return { savedToCloud: false };
}

export function deleteRegionalAlert(id: string): TournamentAlert[] {
  const next = loadAlerts().filter((a) => a.id !== id);
  writeJson(KEYS.alerts, next);
  return next;
}
