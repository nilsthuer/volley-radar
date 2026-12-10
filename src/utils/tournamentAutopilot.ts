import type { DateOverride } from '../services/dataService';
import type { LiveCheckEntry } from '../types/liveChecks';
import type { Tournament } from '../types/tournament';

export function getTodayIsoBerlin(): string {
  try {
    return new Intl.DateTimeFormat('sv-SE', {
      timeZone: 'Europe/Berlin',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

export function isTournamentExpired(
  tournament: Pick<Tournament, 'date' | 'endDate'>,
  todayIso: string
): boolean {
  const effectiveEnd = tournament.endDate || tournament.date;
  if (!effectiveEnd) return false;
  return effectiveEnd < todayIso;
}

export function isTournamentFull(
  tournament: Pick<
    Tournament,
    'registrationStatus' | 'registeredTeams' | 'maxTeams'
  >
): boolean {
  if (tournament.registrationStatus === 'full') return true;
  if (
    typeof tournament.registeredTeams === 'number' &&
    tournament.maxTeams > 0 &&
    tournament.registeredTeams >= tournament.maxTeams
  ) {
    return true;
  }
  return false;
}

export function applyAutopilotUpdate(
  tournament: Tournament,
  liveEntry: LiveCheckEntry | undefined,
  manualOverride: DateOverride | undefined,
  todayIso: string
): Tournament {
  let updated: Tournament = tournament;

  // 1. Live-Check automatisch anwenden (nur für erreichbare, dedizierte Quellen – keine Sammelportale)
  if (liveEntry && liveEntry.reachable && !liveEntry.sharedPortal) {
    const expiredBeforeLive = isTournamentExpired(updated, todayIso);

    // Neuer bestätigter Zukunfts-Termin automatisch übernehmen (bei unbestätigtem oder abgelaufenem Turnier)
    if (
      liveEntry.suggestedDate &&
      liveEntry.suggestedDate >= todayIso &&
      (updated.dateConfirmed === false || expiredBeforeLive)
    ) {
      updated = {
        ...updated,
        date: liveEntry.suggestedDate,
        endDate: undefined,
        dateConfirmed: true,
        dateNote: undefined,
        registrationStatus:
          updated.registrationStatus === 'announced' || expiredBeforeLive
            ? 'open'
            : updated.registrationStatus,
      };
    }

    // Erkannte Team-Belegung automatisch übernehmen
    if (
      typeof liveEntry.detectedRegisteredTeams === 'number' &&
      typeof liveEntry.detectedMaxTeams === 'number' &&
      liveEntry.detectedMaxTeams >= 4
    ) {
      updated = {
        ...updated,
        registeredTeams: liveEntry.detectedRegisteredTeams,
        maxTeams: liveEntry.detectedMaxTeams,
        registrationStatus:
          liveEntry.detectedRegisteredTeams >= liveEntry.detectedMaxTeams
            ? 'full'
            : updated.registrationStatus,
      };
    }

    // Eindeutig erkannten Anmeldestatus automatisch übernehmen
    if (liveEntry.detectedStatus) {
      updated = {
        ...updated,
        registrationStatus: liveEntry.detectedStatus,
      };
    }
  }

  // 2. Manuelle Admin-Overrides haben im Zweifel Vorrang
  if (manualOverride) {
    updated = {
      ...updated,
      date: manualOverride.date,
      endDate: manualOverride.endDate,
      startTime: manualOverride.startTime ?? updated.startTime,
      dateConfirmed: manualOverride.dateConfirmed,
      dateNote: manualOverride.dateConfirmed ? undefined : updated.dateNote,
      registrationStatus: manualOverride.registrationStatus,
    };
  }

  return updated;
}
