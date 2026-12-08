import {
  BellRing,
  CalendarCheck2,
  CheckCircle2,
  Cloud,
  Database,
  Lock,
  Mail,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react';
import { type FormEvent, useMemo, useState } from 'react';
import { isSupabaseConfigured } from '../lib/supabase';
import type { LiveChecksReport } from '../types/liveChecks';
import type {
  Tournament,
  TournamentAlert,
  TournamentReminder,
} from '../types/tournament';
import { formatTournamentDate } from '../utils/formatters';

interface AdminModalProps {
  open: boolean;
  tournaments: Tournament[];
  userTournaments: Tournament[];
  pendingSubmissions: Tournament[];
  reminders: TournamentReminder[];
  alerts: TournamentAlert[];
  liveChecks: LiveChecksReport;
  onClose: () => void;
  onConfirmTournamentDate: (
    tournamentId: string,
    newDate: string,
    startTime: string
  ) => void;
  onMarkRemindersNotified: (tournamentId: string) => void;
  onDeleteReminder: (id: string) => void;
  onDeleteUserTournament: (id: string) => void;
  onApprovePending: (id: string) => void;
  onRejectPending: (id: string) => void;
}

const ADMIN_PIN =
  (import.meta.env.VITE_ADMIN_PIN as string | undefined) || '2027';

export function AdminModal({
  open,
  tournaments,
  userTournaments,
  pendingSubmissions,
  reminders,
  alerts,
  liveChecks,
  onClose,
  onConfirmTournamentDate,
  onMarkRemindersNotified,
  onDeleteReminder,
  onDeleteUserTournament,
  onApprovePending,
  onRejectPending,
}: AdminModalProps) {
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);
  const [activeTab, setActiveTab] = useState<
    'dates' | 'autocheck' | 'submitted' | 'alerts'
  >('dates');
  const [selectedTournamentId, setSelectedTournamentId] = useState('');
  const [newDate, setNewDate] = useState('2027-06-12');
  const [newTime, setNewTime] = useState('09:30');
  const [justUpdatedId, setJustUpdatedId] = useState<string | null>(null);

  const unconfirmedTournaments = useMemo(
    () => tournaments.filter((t) => t.dateConfirmed === false),
    [tournaments]
  );

  const selectedTournament = useMemo(
    () =>
      tournaments.find((t) => t.id === selectedTournamentId) ??
      unconfirmedTournaments[0] ??
      null,
    [tournaments, selectedTournamentId, unconfirmedTournaments]
  );

  const waitingForSelected = useMemo(() => {
    if (!selectedTournament) return [];
    return reminders.filter((r) => r.tournamentId === selectedTournament.id);
  }, [reminders, selectedTournament]);

  if (!open) return null;

  const handleUnlock = (e: FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === ADMIN_PIN) {
      setUnlocked(true);
      setPinError(false);
    } else {
      setPinError(true);
    }
  };

  const handleConfirmDate = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedTournament || !newDate) return;
    onConfirmTournamentDate(selectedTournament.id, newDate, newTime);
    setJustUpdatedId(selectedTournament.id);
  };

  const buildMailtoLink = (t: Tournament, list: TournamentReminder[]) => {
    const bcc = list.map((r) => r.email).join(',');
    const subject = `Fixer Termin steht fest: ${t.title}`;
    const body = `Hallo!\n\nDu hattest dir auf VolleyRadar eine Termin-Erinnerung für „${t.title}“ (${t.city}) eingerichtet.\n\nDer neue Termin steht jetzt fest: ${formatTournamentDate(t)} (ab ${t.startTime} Uhr).\nAlle Voraussetzungen & den Link zur Anmeldung findest du direkt auf VolleyRadar.\n\nViel Spaß beim Turnier!\nDein VolleyRadar-Team`;
    return `mailto:?bcc=${encodeURIComponent(bcc)}&subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-slate-950/65 p-3 sm:p-6 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white/95 px-6 py-4 backdrop-blur">
          <div>
            <h2 className="font-display flex items-center gap-2 text-lg font-extrabold text-slate-900">
              <Database className="h-5 w-5 text-orange-600" />
              VolleyRadar Admin & Datenbank
            </h2>
            <div className="mt-0.5 flex items-center gap-2 text-xs">
              {isSupabaseConfigured ? (
                <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                  <Cloud className="h-3.5 w-3.5" />
                  Supabase Cloud-Datenbank verbunden
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 font-medium text-amber-700">
                  <Database className="h-3.5 w-3.5" />
                  Lokal-Modus aktiv (Supabase-Schema bereit in supabase/schema.sql)
                </span>
              )}
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Schließen"
            className="rounded-full bg-slate-100 p-2 text-slate-600 hover:bg-slate-200 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {!unlocked ? (
          <form onSubmit={handleUnlock} className="mx-auto max-w-sm space-y-4 p-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-700">
              <Lock className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Admin-Bereich entsperren
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Standard-PIN im Prototyp: <code className="rounded bg-slate-100 px-1.5 py-0.5 font-bold text-slate-800">2027</code>
              </p>
            </div>
            <input
              type="password"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="Admin-PIN eingeben"
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-center text-sm font-semibold tracking-widest focus:border-orange-500 focus:outline-none"
            />
            {pinError && (
              <p className="text-xs font-semibold text-red-600">
                Falscher PIN. (Standard: 2027)
              </p>
            )}
            <button
              type="submit"
              className="w-full rounded-xl bg-slate-900 py-2.5 text-xs font-bold text-white hover:bg-orange-600 cursor-pointer"
            >
              Öffnen
            </button>
          </form>
        ) : (
          <div className="space-y-5 p-6">
            {/* Tabs */}
            <div className="flex flex-wrap gap-2 border-b border-slate-100 pb-3">
              <button
                type="button"
                onClick={() => setActiveTab('dates')}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold cursor-pointer ${
                  activeTab === 'dates'
                    ? 'bg-orange-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <CalendarCheck2 className="h-3.5 w-3.5" />
                Termine bestätigen & Erinnerungen ({reminders.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('autocheck')}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold cursor-pointer ${
                  activeTab === 'autocheck'
                    ? 'bg-orange-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Auto-Check ({liveChecks.reachableSources}/{liveChecks.uniqueSources})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('submitted')}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold cursor-pointer ${
                  activeTab === 'submitted'
                    ? 'bg-orange-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Gemeldete Turniere ({userTournaments.length + pendingSubmissions.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('alerts')}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold cursor-pointer ${
                  activeTab === 'alerts'
                    ? 'bg-orange-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <BellRing className="h-3.5 w-3.5" />
                Regionale Alerts ({alerts.length})
              </button>
            </div>

            {activeTab === 'dates' && (
              <div className="space-y-5">
                <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                  <h3 className="font-display text-sm font-bold text-slate-900">
                    Fixen Termin für ein „Termin folgt“-Turnier eintragen
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-600">
                    Sobald ein Verein das genaue 2027-Datum bekanntgibt, trägst du es hier ein – und kannst direkt alle vorgemerkten E-Mails benachrichtigen.
                  </p>

                  <form onSubmit={handleConfirmDate} className="mt-3 space-y-3">
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        Turnier auswählen
                      </label>
                      <select
                        value={selectedTournament?.id ?? ''}
                        onChange={(e) => {
                          setSelectedTournamentId(e.target.value);
                          setJustUpdatedId(null);
                        }}
                        className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold"
                      >
                        {tournaments.map((t) => {
                          const remCount = reminders.filter(
                            (r) => r.tournamentId === t.id
                          ).length;
                          return (
                            <option key={t.id} value={t.id}>
                              [{t.dateConfirmed === false ? 'Termin folgt' : 'Fix'}] {t.title} ({t.city})
                              {remCount > 0 ? ` — ${remCount} warten auf Mail` : ''}
                            </option>
                          );
                        })}
                      </select>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                          Neues fixes Datum
                        </label>
                        <input
                          required
                          type="date"
                          value={newDate}
                          onChange={(e) => setNewDate(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                          Startzeit
                        </label>
                        <input
                          type="time"
                          value={newTime}
                          onChange={(e) => setNewTime(e.target.value)}
                          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold"
                        />
                      </div>
                      <div className="flex items-end">
                        <button
                          type="submit"
                          className="w-full rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer"
                        >
                          Termin jetzt bestätigen
                        </button>
                      </div>
                    </div>
                  </form>

                  {justUpdatedId && selectedTournament?.id === justUpdatedId && (
                    <div className="mt-3 flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs font-semibold text-emerald-800">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      Termin wurde auf „Anmeldung offen“ & fixes Datum aktualisiert!
                    </div>
                  )}

                  {selectedTournament && waitingForSelected.length > 0 && (
                    <div className="mt-4 rounded-xl border border-orange-200 bg-orange-50/70 p-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-900">
                          {waitingForSelected.length}{' '}
                          {waitingForSelected.length === 1
                            ? 'Person wartet'
                            : 'Personen warten'}{' '}
                          auf den Termin für „{selectedTournament.title}“:
                        </span>
                        <div className="flex gap-2">
                          <a
                            href={buildMailtoLink(
                              selectedTournament,
                              waitingForSelected
                            )}
                            className="inline-flex items-center gap-1 rounded-lg bg-orange-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-orange-700"
                          >
                            <Mail className="h-3.5 w-3.5" />
                            E-Mail-Entwurf (BCC)
                          </a>
                          <button
                            type="button"
                            onClick={() =>
                              onMarkRemindersNotified(selectedTournament.id)
                            }
                            className="rounded-lg bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 ring-1 ring-slate-200 hover:bg-slate-100 cursor-pointer"
                          >
                            Als benachrichtigt markieren
                          </button>
                        </div>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {waitingForSelected.map((r) => (
                          <span
                            key={r.id}
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                              r.notified
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-white text-slate-700 ring-1 ring-slate-200'
                            }`}
                          >
                            {r.email}
                            {r.notified && ' ✓'}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* All active reminders list */}
                <div>
                  <h4 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
                    Alle gespeicherten Termin-Erinnerungen ({reminders.length})
                  </h4>
                  {reminders.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-slate-200 p-4 text-xs text-slate-500">
                      Noch keine Termin-Erinnerungen vorhanden. Klick auf ein „Jährlich · Termin folgt“-Turnier und trag dort deine E-Mail ein, um es zu testen!
                    </p>
                  ) : (
                    <ul className="space-y-2">
                      {reminders.map((r) => (
                        <li
                          key={r.id}
                          className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs"
                        >
                          <div>
                            <div className="font-semibold text-slate-900">
                              {r.tournamentTitle}
                            </div>
                            <div className="text-[11px] text-slate-500">
                              {r.email} · {r.notified ? 'Benachrichtigt ✓' : 'Wartet auf fixen Termin'}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => onDeleteReminder(r.id)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'autocheck' && (
              <div className="space-y-4">
                <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-bold text-slate-900">
                      Automatischer Quellen-Check (täglich per GitHub Actions / npm run check-tournaments)
                    </div>
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                      {liveChecks.reachableSources} / {liveChecks.uniqueSources} Quellen erreichbar
                    </span>
                  </div>
                  <p className="mt-1 text-slate-600">
                    Letzter Prüflauf:{' '}
                    <strong>
                      {liveChecks.checkedAt
                        ? new Intl.DateTimeFormat('de-DE', {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          }).format(new Date(liveChecks.checkedAt))
                        : 'Noch nicht gelaufen'}
                    </strong>
                    {' · '}Erkannte Änderungen: <strong>{liveChecks.changedCount}</strong>
                  </p>
                </div>

                <div className="space-y-2">
                  {tournaments
                    .filter((t) => {
                      const c = liveChecks.results[t.id];
                      return (
                        c &&
                        (c.foundDates2027.length > 0 ||
                          c.detectedStatus ||
                          c.spotsHint ||
                          c.pageChanged ||
                          !c.reachable)
                      );
                    })
                    .slice(0, 20)
                    .map((t) => {
                      const c = liveChecks.results[t.id];
                      return (
                        <div
                          key={t.id}
                          className="flex flex-col justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs sm:flex-row sm:items-center"
                        >
                          <div>
                            <div className="font-bold text-slate-900">
                              {t.title}{' '}
                              <span className="font-normal text-slate-500">
                                ({t.city})
                              </span>
                            </div>
                            <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px]">
                              {!c.reachable ? (
                                <span className="font-semibold text-amber-700">
                                  Quelle blockiert/nicht erreichbar (HTTP {c.httpStatus || 'Timeout'})
                                </span>
                              ) : (
                                <>
                                  {c.foundDates2027.length > 0 && (
                                    <span className="rounded bg-sky-50 px-1.5 py-0.5 font-semibold text-sky-800">
                                      2027-Daten gefunden: {c.foundDates2027.slice(0, 3).join(', ')}
                                    </span>
                                  )}
                                  {c.detectedStatus && (
                                    <span className="rounded bg-orange-50 px-1.5 py-0.5 font-semibold text-orange-800">
                                      Signal: {c.detectedStatus}
                                    </span>
                                  )}
                                  {c.spotsHint && (
                                    <span className="rounded bg-emerald-50 px-1.5 py-0.5 font-semibold text-emerald-800">
                                      Plätze: {c.spotsHint}
                                    </span>
                                  )}
                                  {c.pageChanged && (
                                    <span className="rounded bg-purple-50 px-1.5 py-0.5 font-semibold text-purple-800">
                                      Seite geändert!
                                    </span>
                                  )}
                                </>
                              )}
                            </div>
                          </div>
                          {c.reachable && (
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedTournamentId(t.id);
                                setActiveTab('dates');
                              }}
                              className="shrink-0 rounded-lg bg-slate-900 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-orange-600 cursor-pointer"
                            >
                              Termin übernehmen
                            </button>
                          )}
                        </div>
                      );
                    })}
                </div>
              </div>
            )}

            {activeTab === 'submitted' && (
              <div className="space-y-4">
                {pendingSubmissions.length > 0 && (
                  <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
                    <h4 className="mb-2 text-xs font-bold text-amber-900">
                      Wartet auf manuelle Freigabe ({pendingSubmissions.length})
                    </h4>
                    <ul className="space-y-2">
                      {pendingSubmissions.map((t) => (
                        <li
                          key={t.id}
                          className="flex flex-col justify-between gap-2 rounded-xl bg-white px-3.5 py-2.5 text-xs sm:flex-row sm:items-center"
                        >
                          <div>
                            <div className="font-bold text-slate-900">{t.title}</div>
                            <div className="text-slate-500">
                              {t.city} ({t.state}) · {formatTournamentDate(t)} · {t.organizer}
                            </div>
                          </div>
                          <div className="flex shrink-0 gap-2">
                            <button
                              type="button"
                              onClick={() => onApprovePending(t.id)}
                              className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 cursor-pointer"
                            >
                              Freigeben
                            </button>
                            <button
                              type="button"
                              onClick={() => onRejectPending(t.id)}
                              className="rounded-lg bg-white px-2.5 py-1.5 text-xs font-semibold text-red-600 ring-1 ring-red-200 hover:bg-red-50 cursor-pointer"
                            >
                              Ablehnen
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div>
                  <h4 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
                    Veröffentlichte Community-Turniere ({userTournaments.length})
                  </h4>
                  {userTournaments.length === 0 ? (
                    <p className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
                      Noch keine eigenen Turniere über „+ Turnier melden“ veröffentlicht.
                    </p>
                  ) : (
                    <ul className="space-y-2">
                      {userTournaments.map((t) => (
                        <li
                          key={t.id}
                          className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-4 py-3 text-xs"
                        >
                          <div>
                            <div className="font-bold text-slate-900">{t.title}</div>
                            <div className="text-slate-500">
                              {t.city} ({t.state}) · {formatTournamentDate(t)} · {t.sourceName}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => onDeleteUserTournament(t.id)}
                            className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-xs font-semibold text-red-600 ring-1 ring-red-200 hover:bg-red-50 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Löschen
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'alerts' && (
              <div>
                {alerts.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-xs text-slate-500">
                    Noch keine regionalen Alerts angelegt.
                  </p>
                ) : (
                  <ul className="space-y-2">
                    {alerts.map((a) => (
                      <li
                        key={a.id}
                        className="rounded-xl bg-slate-50 px-4 py-3 text-xs"
                      >
                        <div className="font-bold text-slate-900">
                          {a.email} — {a.city} (+{a.radiusKm} km)
                        </div>
                        <div className="text-slate-500">
                          Beläge: {a.surfaces.join(', ')} · Kategorien: {a.categories.join(', ')}
                          {a.onlyNoLicense ? ' · ohne Lizenz' : ''}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
