import {
  BadgeCheck,
  Bell,
  Calendar,
  Euro,
  MapPin,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import type { Tournament } from '../types/tournament';
import {
  CATEGORY_LABELS,
  formatTournamentDate,
  LEVEL_LABELS,
  STATUS_CONFIG,
  SURFACE_BADGE_CLASS,
  SURFACE_LABELS,
} from '../utils/formatters';

interface TournamentCardProps {
  tournament: Tournament;
  distanceKm?: number;
  isSelected: boolean;
  hasReminder?: boolean;
  onSelect: () => void;
  onHover: (id: string | null) => void;
}

export function TournamentCard({
  tournament,
  distanceKm,
  isSelected,
  hasReminder,
  onSelect,
  onHover,
}: TournamentCardProps) {
  const status = STATUS_CONFIG[tournament.registrationStatus];
  const hasSlotCount = typeof tournament.registeredTeams === 'number';
  const spotsLeft = hasSlotCount
    ? Math.max(0, tournament.maxTeams - (tournament.registeredTeams ?? 0))
    : null;
  const fillPercent = hasSlotCount
    ? Math.min(
        100,
        Math.round(((tournament.registeredTeams ?? 0) / tournament.maxTeams) * 100)
      )
    : 0;

  return (
    <article
      onClick={onSelect}
      onMouseEnter={() => onHover(tournament.id)}
      onMouseLeave={() => onHover(null)}
      className={`group relative cursor-pointer rounded-2xl border bg-white p-4 sm:p-5 transition-all duration-150 ${
        isSelected
          ? 'border-orange-500 ring-2 ring-orange-500/20 shadow-md'
          : tournament.featured
            ? 'border-orange-200/90 shadow-sm hover:border-orange-400 hover:shadow-md'
            : 'border-slate-200/90 shadow-xs hover:border-slate-300 hover:shadow-md'
      }`}
    >
      {/* Top badges row */}
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {tournament.featured && (
            <span className="inline-flex items-center gap-1 rounded-full bg-orange-500 px-2.5 py-0.5 text-[11px] font-semibold text-white">
              <Sparkles className="h-3 w-3" />
              Top-Turnier
            </span>
          )}
          {tournament.userSubmitted && (
            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 ring-1 ring-indigo-600/20">
              Neu eingereicht
            </span>
          )}
          <span className="inline-flex items-center rounded-full bg-slate-900/5 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
            {tournament.state}
          </span>
          <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${SURFACE_BADGE_CLASS[tournament.surface]}`}
          >
            {SURFACE_LABELS[tournament.surface]}
          </span>
          <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
            {tournament.format} · {CATEGORY_LABELS[tournament.category]}
          </span>
          <span className="inline-flex items-center rounded-full bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 ring-1 ring-slate-200/80">
            {LEVEL_LABELS[tournament.level]}
          </span>
        </div>

        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${status.badgeClass}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${status.dotClass}`} />
          {status.label}
        </span>
      </div>

      {/* Title & organizer */}
      <h3 className="font-display text-base sm:text-lg font-bold leading-snug text-slate-900 group-hover:text-orange-600 transition-colors">
        {tournament.title}
      </h3>
      <p className="mt-0.5 text-xs font-medium text-slate-500">
        {tournament.organizer} · Quelle: {tournament.sourceName}
      </p>

      {/* Key metadata grid */}
      <div className="mt-3 grid grid-cols-1 gap-1.5 text-xs text-slate-700 sm:grid-cols-2">
        <div className="flex items-center gap-2">
          <Calendar className="h-3.5 w-3.5 shrink-0 text-orange-600" />
          <span className="font-medium">
            {formatTournamentDate(tournament)}
            {tournament.dateConfirmed !== false && tournament.startTime
              ? ` · ab ${tournament.startTime} Uhr`
              : ''}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-orange-600" />
          <span className="truncate">
            <strong className="font-semibold text-slate-900">{tournament.city}</strong>
            {typeof distanceKm === 'number' && (
              <span className="ml-1 rounded bg-orange-50 px-1.5 py-0.5 text-[11px] font-semibold text-orange-700">
                {distanceKm} km
              </span>
            )}{' '}
            · {tournament.venue}
          </span>
        </div>
      </div>

      {/* Prerequisites highlight strip */}
      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 text-xs">
        {tournament.licenseRequired ? (
          <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2 py-1 font-medium text-amber-800">
            <BadgeCheck className="h-3.5 w-3.5" />
            Spielerpass / Lizenz nötig
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2 py-1 font-medium text-emerald-700">
            <ShieldCheck className="h-3.5 w-3.5" />
            Kein Spielerpass nötig
          </span>
        )}

        {tournament.genderRule && (
          <span className="inline-flex items-center gap-1 rounded-lg bg-slate-50 px-2 py-1 font-medium text-slate-600">
            <Users className="h-3.5 w-3.5 text-slate-400" />
            {tournament.genderRule}
          </span>
        )}

        <span className="inline-flex items-center gap-1 rounded-lg bg-slate-50 px-2 py-1 font-semibold text-slate-800">
          <Euro className="h-3.5 w-3.5 text-slate-400" />
          {tournament.entryFeeEuro > 0
            ? `${tournament.entryFeeEuro} € / Team`
            : 'laut Ausschreibung'}
        </span>
      </div>

      {/* Bottom capacity bar & action */}
      <div className="mt-3.5 flex items-center justify-between gap-4">
        {hasSlotCount && spotsLeft !== null ? (
          <div className="flex-1">
            <div className="mb-1 flex items-center justify-between text-[11px] text-slate-500">
              <span>
                {tournament.registeredTeams} / {tournament.maxTeams} Teams
              </span>
              <span className="font-medium text-slate-700">
                {spotsLeft === 1
                  ? 'Noch 1 Platz frei'
                  : spotsLeft > 1
                    ? `Noch ${spotsLeft} Plätze frei`
                    : 'Keine freien Plätze'}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full transition-all ${
                  fillPercent >= 100
                    ? 'bg-slate-400'
                    : fillPercent >= 80
                      ? 'bg-amber-500'
                      : 'bg-emerald-500'
                }`}
                style={{ width: `${fillPercent}%` }}
              />
            </div>
          </div>
        ) : (
          <div className="flex flex-1 flex-wrap items-center gap-2 text-xs text-slate-500">
            <span>
              Starterfeld:{' '}
              <strong className="font-semibold text-slate-700">
                ca. {tournament.maxTeams} Teams
              </strong>
            </span>
            {tournament.dateConfirmed === false && (
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  hasReminder
                    ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20'
                    : 'bg-sky-50 text-sky-700 ring-1 ring-sky-600/20'
                }`}
              >
                <Bell className="h-3 w-3" />
                {hasReminder ? 'Erinnerung aktiv' : 'Termin-Erinnerung'}
              </span>
            )}
          </div>
        )}

        <span className="shrink-0 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition-colors group-hover:bg-orange-600">
          Details →
        </span>
      </div>
    </article>
  );
}
