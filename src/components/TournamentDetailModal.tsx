import {
  BadgeCheck,
  Bell,
  Calendar,
  CheckCircle2,
  Clock,
  Coffee,
  Euro,
  ExternalLink,
  Hotel,
  Info,
  Mail,
  MapPin,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { type FormEvent, useState } from 'react';
import {
  getHotelAffiliateUrl,
  getProductsForSurface,
} from '../config/monetization';
import type { Tournament, TournamentReminder } from '../types/tournament';
import {
  CATEGORY_LABELS,
  formatDateShortDE,
  formatTournamentDate,
  LEVEL_LABELS,
  STATUS_CONFIG,
  SURFACE_BADGE_CLASS,
  SURFACE_LABELS,
} from '../utils/formatters';

interface TournamentDetailModalProps {
  tournament: Tournament | null;
  distanceKm?: number;
  reminders: TournamentReminder[];
  onClose: () => void;
  onSubscribeReminder: (
    tournamentId: string,
    tournamentTitle: string,
    email: string
  ) => Promise<{ duplicate: boolean; savedToCloud: boolean }>;
}

export function TournamentDetailModal({
  tournament,
  distanceKm,
  reminders,
  onClose,
  onSubscribeReminder,
}: TournamentDetailModalProps) {
  const [reminderEmail, setReminderEmail] = useState('');
  const [reminderState, setReminderState] = useState<
    'idle' | 'saving' | 'saved' | 'duplicate'
  >('idle');

  if (!tournament) return null;

  const status = STATUS_CONFIG[tournament.registrationStatus];
  const hasSlotCount = typeof tournament.registeredTeams === 'number';
  const spotsLeft = hasSlotCount
    ? Math.max(0, tournament.maxTeams - (tournament.registeredTeams ?? 0))
    : null;
  const isMultiDay = Boolean(
    tournament.endDate && tournament.endDate !== tournament.date
  );
  const products = getProductsForSurface(tournament.surface);
  const tournamentReminders = reminders.filter(
    (r) => r.tournamentId === tournament.id
  );

  const handleReminderSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!reminderEmail.trim()) return;
    setReminderState('saving');
    const result = await onSubscribeReminder(
      tournament.id,
      tournament.title,
      reminderEmail.trim()
    );
    setReminderState(result.duplicate ? 'duplicate' : 'saved');
    if (!result.duplicate) {
      setReminderEmail('');
    }
  };

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-slate-950/60 p-3 sm:p-6 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top sticky header */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-slate-100 bg-white/95 px-6 py-4 backdrop-blur">
          <div>
            <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
              {tournament.featured && (
                <span className="inline-flex items-center gap-1 rounded-full bg-orange-500 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                  <Sparkles className="h-3 w-3" />
                  Top-Turnier
                </span>
              )}
              <span className="rounded-full bg-slate-900/5 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                {tournament.state}
              </span>
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${SURFACE_BADGE_CLASS[tournament.surface]}`}
              >
                {SURFACE_LABELS[tournament.surface]}
              </span>
              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
                {tournament.format} · {CATEGORY_LABELS[tournament.category]}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${status.badgeClass}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${status.dotClass}`} />
                {status.label}
              </span>
            </div>
            <h2 className="font-display text-xl font-extrabold leading-tight text-slate-900">
              {tournament.title}
            </h2>
            <p className="mt-0.5 text-xs font-medium text-slate-500">
              Ausrichter: {tournament.organizer}
            </p>
          </div>

          <button
            onClick={onClose}
            aria-label="Schließen"
            className="rounded-full bg-slate-100 p-2 text-slate-600 transition-colors hover:bg-slate-200 hover:text-slate-900 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-6 p-6">
          {/* Quick facts cards */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl bg-slate-50 p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                <Calendar className="h-3.5 w-3.5 text-orange-600" />
                Termin
              </div>
              <div className="mt-1 text-sm font-bold text-slate-900">
                {formatTournamentDate(tournament)}
              </div>
              <div className="text-xs text-slate-600">
                {tournament.dateConfirmed === false
                  ? 'Jährliches Turnier (fixer Termin folgt)'
                  : `Beginn ab ${tournament.startTime} Uhr`}
              </div>
            </div>

            <div className="rounded-2xl bg-slate-50 p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                <MapPin className="h-3.5 w-3.5 text-orange-600" />
                Ort
              </div>
              <div className="mt-1 text-sm font-bold text-slate-900">
                {tournament.city}{' '}
                {typeof distanceKm === 'number' && (
                  <span className="text-xs font-semibold text-orange-600">
                    ({distanceKm} km)
                  </span>
                )}
              </div>
              <div className="text-xs text-slate-600">{tournament.venue}</div>
            </div>

            <div className="rounded-2xl bg-slate-50 p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                <Euro className="h-3.5 w-3.5 text-orange-600" />
                Startgeld
              </div>
              <div className="mt-1 text-sm font-bold text-slate-900">
                {tournament.entryFeeEuro > 0
                  ? `${tournament.entryFeeEuro} €`
                  : 'Laut Ausschreibung'}
              </div>
              <div className="text-xs text-slate-600">
                {tournament.feeNote || 'pro Team'}
              </div>
            </div>
          </div>

          {/* Per-Tournament Date Reminder Signup (especially prominent when dateConfirmed === false) */}
          <div
            className={`rounded-2xl border p-4 ${
              tournament.dateConfirmed === false
                ? 'border-sky-300 bg-sky-50/75'
                : 'border-slate-200 bg-slate-50/60'
            }`}
          >
            <div className="flex items-start gap-3">
              <div
                className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                  tournament.dateConfirmed === false
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-200 text-slate-700'
                }`}
              >
                <Bell className="h-4 w-4" />
              </div>
              <div className="flex-1">
                <h3 className="font-display text-sm font-bold text-slate-900">
                  {tournament.dateConfirmed === false
                    ? 'Termin-Erinnerung: Sofort Mail bekommen, sobald der fixe Termin feststeht!'
                    : 'E-Mail-Erinnerung bei Änderungen oder Anmeldestart'}
                </h3>
                <p className="mt-0.5 text-xs text-slate-600">
                  {tournament.dateConfirmed === false
                    ? 'Dieses Turnier findet jedes Jahr statt, der genaue 2027-Termin wird aber erst noch veröffentlicht. Trag deine E-Mail ein – wir melden uns sofort, sobald das Datum fix ist.'
                    : 'Hinterlasse deine E-Mail, falls wir dich über Updates oder die nächste Auflage informieren sollen.'}
                </p>

                <form
                  onSubmit={handleReminderSubmit}
                  className="mt-3 flex flex-col gap-2 sm:flex-row"
                >
                  <input
                    required
                    type="email"
                    value={reminderEmail}
                    onChange={(e) => {
                      setReminderEmail(e.target.value);
                      if (reminderState !== 'idle') setReminderState('idle');
                    }}
                    placeholder="deine.email@beispiel.de"
                    className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-900 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-500/20"
                  />
                  <button
                    type="submit"
                    disabled={reminderState === 'saving'}
                    className="shrink-0 rounded-xl bg-sky-600 px-4 py-2 text-xs font-bold text-white shadow-2xs transition-colors hover:bg-sky-700 disabled:opacity-60 cursor-pointer"
                  >
                    {reminderState === 'saving'
                      ? 'Speichere …'
                      : 'Termin merken'}
                  </button>
                </form>

                {reminderState === 'saved' && (
                  <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    Gespeichert! Du bekommst Bescheid, sobald der fixe Termin für dieses Turnier da ist.
                  </p>
                )}
                {reminderState === 'duplicate' && (
                  <p className="mt-2 text-xs font-semibold text-sky-800">
                    Diese E-Mail ist bereits für dieses Turnier vorgemerkt.
                  </p>
                )}
                {tournamentReminders.length > 0 && (
                  <p className="mt-1.5 text-[11px] font-medium text-slate-500">
                    Bereits vorgemerkt: {tournamentReminders.length}{' '}
                    {tournamentReminders.length === 1 ? 'E-Mail' : 'E-Mails'}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 className="font-display text-sm font-bold text-slate-900">
              Über das Turnier
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              {tournament.description}
            </p>
            {tournament.highlights.length > 0 && (
              <ul className="mt-3 space-y-1.5">
                {tournament.highlights.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 text-xs text-slate-700"
                  >
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Prerequisites Box */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
            <h3 className="font-display mb-3 flex items-center gap-2 text-sm font-bold text-slate-900">
              <Info className="h-4 w-4 text-orange-600" />
              Voraussetzungen & Regeln auf einen Blick
            </h3>
            <dl className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
              <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70">
                <dt className="flex items-center gap-1.5 font-semibold text-slate-900">
                  {tournament.licenseRequired ? (
                    <BadgeCheck className="h-4 w-4 text-amber-600" />
                  ) : (
                    <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  )}
                  Spielerpass / Lizenz
                </dt>
                <dd className="mt-1 text-slate-600">{tournament.licenseNote}</dd>
              </div>

              <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70">
                <dt className="flex items-center gap-1.5 font-semibold text-slate-900">
                  <Users className="h-4 w-4 text-slate-600" />
                  Spielstärke & Modus
                </dt>
                <dd className="mt-1 text-slate-600">
                  <strong>{LEVEL_LABELS[tournament.level]}:</strong>{' '}
                  {tournament.levelDetails}
                </dd>
              </div>

              {tournament.genderRule && (
                <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70">
                  <dt className="font-semibold text-slate-900">
                    Team-Zusammensetzung
                  </dt>
                  <dd className="mt-1 text-slate-600">{tournament.genderRule}</dd>
                </div>
              )}

              {tournament.ageRule && (
                <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70">
                  <dt className="font-semibold text-slate-900">Alter</dt>
                  <dd className="mt-1 text-slate-600">{tournament.ageRule}</dd>
                </div>
              )}

              <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70">
                <dt className="font-semibold text-slate-900">Schiedsgericht</dt>
                <dd className="mt-1 text-slate-600">{tournament.refereeRule}</dd>
              </div>

              <div className="rounded-xl bg-white p-3 ring-1 ring-slate-200/70">
                <dt className="flex items-center gap-1.5 font-semibold text-slate-900">
                  <Coffee className="h-4 w-4 text-slate-500" />
                  Verpflegung
                </dt>
                <dd className="mt-1 text-slate-600">{tournament.catering}</dd>
              </div>
            </dl>
          </div>

          {/* Registration & Address */}
          <div className="flex flex-col gap-3 rounded-2xl border border-orange-200 bg-orange-50/60 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1 text-xs">
              <div className="flex items-center gap-1.5 font-bold text-slate-900">
                <Clock className="h-3.5 w-3.5 text-orange-600" />
                {tournament.registrationDeadline
                  ? `Anmeldeschluss: ${formatDateShortDE(tournament.registrationDeadline)}`
                  : 'Anmeldung über offizielle Vereins-/Verbandsseite'}
              </div>
              <div className="text-slate-600">
                {hasSlotCount && spotsLeft !== null
                  ? `Belegung: ${tournament.registeredTeams} von ${tournament.maxTeams} Teams (${spotsLeft > 0 ? `noch ${spotsLeft} frei` : 'ausgebucht / Warteliste'})`
                  : `Typische Feldgröße: ca. ${tournament.maxTeams} Teams`}
              </div>
              <div className="text-slate-500">Adresse: {tournament.address}</div>
            </div>

            <div className="flex flex-wrap gap-2">
              {tournament.contactEmail && (
                <a
                  href={`mailto:${tournament.contactEmail}?subject=Anfrage%20Turnier:%20${encodeURIComponent(tournament.title)}`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  <Mail className="h-3.5 w-3.5" />
                  Rückfrage
                </a>
              )}
              <a
                href={tournament.registrationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-4 py-2.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-orange-700"
              >
                Zur offiziellen Seite
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          {/* Real Affiliate Equipment & Hotel Section */}
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/60 p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                <ShoppingBag className="h-3.5 w-3.5 text-teal-600" />
                Passende Ausrüstung zum Turnier
              </span>
              <span className="rounded bg-slate-200/80 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                Werbung / Affiliate-Links *
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {products.map((p) => (
                <a
                  key={p.id}
                  href={p.url}
                  target="_blank"
                  rel="noopener noreferrer sponsored"
                  className="group flex items-center justify-between gap-2 rounded-xl bg-white p-3 ring-1 ring-slate-200/80 transition-all hover:ring-teal-500"
                >
                  <div>
                    <div className="text-xs font-bold text-slate-900 group-hover:text-teal-700">
                      {p.title}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {p.priceHint} · {p.partnerName} *
                    </div>
                  </div>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0 text-teal-600" />
                </a>
              ))}

              {isMultiDay && (
                <a
                  href={getHotelAffiliateUrl(tournament.city)}
                  target="_blank"
                  rel="noopener noreferrer sponsored"
                  className="group flex items-center justify-between gap-2 rounded-xl bg-teal-50/70 p-3 ring-1 ring-teal-200 transition-all hover:ring-teal-500 sm:col-span-2"
                >
                  <div className="flex items-center gap-2.5">
                    <Hotel className="h-4 w-4 text-teal-700" />
                    <div>
                      <div className="text-xs font-bold text-slate-900">
                        Günstige Unterkunft für das Wochenende in {tournament.city} finden
                      </div>
                      <div className="text-[11px] text-slate-600">
                        Hotels & Ferienwohnungen in Hallennähe · Partner-Link *
                      </div>
                    </div>
                  </div>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0 text-teal-700" />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
