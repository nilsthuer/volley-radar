import {
  Bell,
  ChevronDown,
  Compass,
  Database,
  Info,
  LayoutList,
  Map as MapIcon,
  Plus,
  SplitSquareHorizontal,
} from 'lucide-react';
import { Fragment, useEffect, useMemo, useState } from 'react';
import { AdminModal } from './components/AdminModal';
import {
  EquipmentShowcaseSection,
  InFeedAffiliateCard,
} from './components/AffiliateBanner';
import { AlertModal } from './components/AlertModal';
import { FilterBar } from './components/FilterBar';
import { LegalModal } from './components/LegalModal';
import { SubmitTournamentModal } from './components/SubmitTournamentModal';
import { TournamentCard } from './components/TournamentCard';
import { TournamentDetailModal } from './components/TournamentDetailModal';
import { TournamentMap } from './components/TournamentMap';
import {
  getPathForState,
  getStateFromPathname,
  getStateSeoConfig,
  STATE_SEO_LIST,
} from './config/stateSeo';
import {
  calculateDistanceKm,
  findCityByNameOrZip,
  GERMAN_STATES,
} from './data/germanyCities';
import liveChecksRaw from './data/liveChecks.json';
import { INITIAL_TOURNAMENTS } from './data/tournaments';
import { isSupabaseConfigured } from './lib/supabase';
import {
  addRegionalAlert,
  addTournamentReminder,
  approvePendingSubmission,
  type DateOverride,
  deleteLocalSubmittedTournament,
  deleteRegionalAlert,
  deleteReminder,
  loadAlerts,
  loadDateOverrides,
  loadPendingSubmissions,
  loadReminders,
  loadSubmittedTournaments,
  markRemindersNotified,
  rejectPendingSubmission,
  saveDateOverride,
  submitTournament,
} from './services/dataService';
import type { LiveChecksReport } from './types/liveChecks';
import type {
  FilterState,
  Tournament,
  TournamentAlert,
  TournamentReminder,
} from './types/tournament';
import {
  applyAutopilotUpdate,
  getTodayIsoBerlin,
  isTournamentExpired,
  isTournamentFull,
} from './utils/tournamentAutopilot';

const liveChecks = liveChecksRaw as LiveChecksReport;

const PAGE_SIZE = 24;

const DEFAULT_FILTERS: FilterState = {
  query: '',
  state: 'all',
  originCity: 'Erfurt',
  radiusKm: 1000,
  surface: 'all',
  category: 'all',
  format: 'all',
  level: 'all',
  onlyNoLicense: false,
  onlyOpen: false,
  onlyConfirmedDates: false,
  sortBy: 'date',
};

type ViewMode = 'split' | 'list' | 'map';

function getInitialFiltersFromUrl(): FilterState {
  if (typeof window === 'undefined') return DEFAULT_FILTERS;
  const initialState = getStateFromPathname(window.location.pathname);
  if (initialState === 'all') return DEFAULT_FILTERS;
  const seo = getStateSeoConfig(initialState);
  return {
    ...DEFAULT_FILTERS,
    state: initialState,
    originCity: seo?.capitalCity ?? DEFAULT_FILTERS.originCity,
  };
}

export function App() {
  const [userTournaments, setUserTournaments] = useState<Tournament[]>([]);
  const [pendingSubmissions, setPendingSubmissions] = useState<Tournament[]>(() =>
    loadPendingSubmissions()
  );
  const [dateOverrides, setDateOverrides] = useState<
    Record<string, DateOverride>
  >(() => loadDateOverrides());
  const [reminders, setReminders] = useState<TournamentReminder[]>([]);
  const [alerts, setAlerts] = useState<TournamentAlert[]>(() => loadAlerts());

  const [filters, setFilters] = useState<FilterState>(getInitialFiltersFromUrl);
  const [visibleLimit, setVisibleLimit] = useState(PAGE_SIZE);
  const [viewMode, setViewMode] = useState<ViewMode>('split');
  const [selectedTournamentId, setSelectedTournamentId] = useState<
    string | null
  >(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [submitOpen, setSubmitOpen] = useState(false);
  const [alertOpen, setAlertOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [legalMode, setLegalMode] = useState<'impressum' | 'datenschutz' | null>(null);
  const [regionMenuOpen, setRegionMenuOpen] = useState(false);

  useEffect(() => {
    void loadSubmittedTournaments().then(setUserTournaments);
    void loadReminders().then(setReminders);
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      const nextState = getStateFromPathname(window.location.pathname);
      setFilters((prev) => ({ ...prev, state: nextState }));
      setVisibleLimit(PAGE_SIZE);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const updateFilters = (next: FilterState) => {
    if (next.state !== filters.state && typeof window !== 'undefined') {
      const targetPath = getPathForState(next.state);
      if (window.location.pathname !== targetPath) {
        window.history.pushState({}, '', targetPath);
      }
    }
    setFilters(next);
    setVisibleLimit(PAGE_SIZE);
  };

  const todayIso = useMemo(() => getTodayIsoBerlin(), []);

  const allMergedTournaments = useMemo(() => {
    const merged = [...userTournaments, ...INITIAL_TOURNAMENTS];
    return merged.map((t) =>
      applyAutopilotUpdate(
        t,
        liveChecks.results?.[t.id],
        dateOverrides[t.id],
        todayIso
      )
    );
  }, [userTournaments, dateOverrides, todayIso]);

  const { activeTournaments, hiddenExpiredCount, hiddenFullCount } = useMemo(() => {
    const active: Tournament[] = [];
    let expired = 0;
    let full = 0;

    for (const t of allMergedTournaments) {
      if (isTournamentExpired(t, todayIso)) {
        expired++;
        continue;
      }
      if (isTournamentFull(t)) {
        full++;
        continue;
      }
      active.push(t);
    }

    return {
      activeTournaments: active,
      hiddenExpiredCount: expired,
      hiddenFullCount: full,
    };
  }, [allMergedTournaments, todayIso]);

  const allTournaments = activeTournaments;

  const lastAutoCheckLabel = useMemo(() => {
    if (!liveChecks.checkedAt) return null;
    try {
      return new Intl.DateTimeFormat('de-DE', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      }).format(new Date(liveChecks.checkedAt));
    } catch {
      return null;
    }
  }, []);

  const stateCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const t of allTournaments) {
      counts[t.state] = (counts[t.state] ?? 0) + 1;
    }
    return counts;
  }, [allTournaments]);

  const selectedTournament = useMemo(
    () => allTournaments.find((t) => t.id === selectedTournamentId) ?? null,
    [allTournaments, selectedTournamentId]
  );

  const reminderSet = useMemo(
    () => new Set(reminders.map((r) => r.tournamentId)),
    [reminders]
  );

  const originCityObj = useMemo(
    () =>
      filters.originCity
        ? findCityByNameOrZip(filters.originCity) ?? null
        : null,
    [filters.originCity]
  );

  const filteredWithDistance = useMemo(() => {
    const q = filters.query.trim().toLowerCase();

    const mapped = allTournaments.map((t) => {
      const distanceKm = originCityObj
        ? calculateDistanceKm(originCityObj.lat, originCityObj.lng, t.lat, t.lng)
        : undefined;
      return { tournament: t, distanceKm };
    });

    const filtered = mapped.filter(({ tournament: t, distanceKm }) => {
      if (filters.state !== 'all' && t.state !== filters.state) return false;
      if (q) {
        const hay =
          `${t.title} ${t.organizer} ${t.city} ${t.zip} ${t.state} ${t.venue} ${t.levelDetails} ${t.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (filters.surface !== 'all' && t.surface !== filters.surface) return false;
      if (filters.category !== 'all' && t.category !== filters.category)
        return false;
      if (filters.format !== 'all' && t.format !== filters.format) return false;
      if (filters.level !== 'all' && t.level !== filters.level) return false;
      if (filters.onlyNoLicense && t.licenseRequired) return false;
      if (
        filters.onlyOpen &&
        t.registrationStatus !== 'open' &&
        t.registrationStatus !== 'few_spots'
      ) {
        return false;
      }
      if (filters.onlyConfirmedDates && t.dateConfirmed === false) return false;
      if (
        originCityObj &&
        filters.radiusKm < 1000 &&
        typeof distanceKm === 'number' &&
        distanceKm > filters.radiusKm
      ) {
        return false;
      }
      return true;
    });

    filtered.sort((a, b) => {
      if (filters.sortBy === 'date') {
        if (Boolean(a.tournament.featured) !== Boolean(b.tournament.featured)) {
          return a.tournament.featured ? -1 : 1;
        }
        return a.tournament.date.localeCompare(b.tournament.date);
      }
      if (filters.sortBy === 'distance') {
        return (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999);
      }
      if (filters.sortBy === 'fee') {
        const feeA =
          a.tournament.entryFeeEuro > 0 ? a.tournament.entryFeeEuro : 999;
        const feeB =
          b.tournament.entryFeeEuro > 0 ? b.tournament.entryFeeEuro : 999;
        return feeA - feeB;
      }
      return 0;
    });

    return filtered;
  }, [allTournaments, filters, originCityObj]);

  const visibleTournaments = useMemo(
    () => filteredWithDistance.map((item) => item.tournament),
    [filteredWithDistance]
  );

  const pagedItems = useMemo(
    () => filteredWithDistance.slice(0, visibleLimit),
    [filteredWithDistance, visibleLimit]
  );

  const selectedDistance = useMemo(() => {
    if (!selectedTournament || !originCityObj) return undefined;
    return calculateDistanceKm(
      originCityObj.lat,
      originCityObj.lng,
      selectedTournament.lat,
      selectedTournament.lng
    );
  }, [selectedTournament, originCityObj]);

  const stats = useMemo(() => {
    const confirmedCount = allTournaments.filter(
      (t) => t.dateConfirmed !== false
    ).length;
    const noLicenseCount = allTournaments.filter(
      (t) => !t.licenseRequired
    ).length;
    const coveredStates = Object.keys(stateCounts).length;
    return {
      total: allTournaments.length,
      confirmedCount,
      noLicenseCount,
      coveredStates,
    };
  }, [allTournaments, stateCounts]);

  const activeRegionLabel =
    filters.state === 'all' ? 'Deutschland' : filters.state;

  const activeStateSeo =
    filters.state === 'all' ? undefined : getStateSeoConfig(filters.state);

  useEffect(() => {
    const baseUrl = 'https://volleyradar.de';
    if (activeStateSeo) {
      const count = stateCounts[activeStateSeo.state] ?? 0;
      document.title = `Volleyballturniere in ${activeStateSeo.state} (${count} Turniere) – Halle, Beach & Mixed | VolleyRadar`;
      const desc = document.querySelector('meta[name="description"]');
      if (desc) {
        desc.setAttribute('content', activeStateSeo.intro);
      }
      const canonical = document.querySelector('link[rel="canonical"]');
      if (canonical) {
        canonical.setAttribute('href', `${baseUrl}/${activeStateSeo.slug}`);
      }
    } else {
      document.title =
        'VolleyRadar – Alle Volleyballturniere in Deutschland (16 Bundesländer)';
      const desc = document.querySelector('meta[name="description"]');
      if (desc) {
        desc.setAttribute(
          'content',
          'Finde über 200 Freizeit-, Mixed-, Hallen-, Rasen- und Beachvolleyball-Turniere in ganz Deutschland. Mit interaktiver Karte, Umkreissuche, Level-Filter und täglicher Quellprüfung.'
        );
      }
      const canonical = document.querySelector('link[rel="canonical"]');
      if (canonical) {
        canonical.setAttribute('href', `${baseUrl}/`);
      }
    }
  }, [activeStateSeo, stateCounts]);

  const handleAddTournament = async (t: Tournament, autoApproved: boolean) => {
    if (autoApproved) {
      setUserTournaments((prev) => [t, ...prev]);
    } else {
      setPendingSubmissions((prev) => [t, ...prev]);
    }
    await submitTournament(t, autoApproved);
  };

  const handleSubscribeReminder = async (
    tournamentId: string,
    tournamentTitle: string,
    email: string
  ) => {
    const res = await addTournamentReminder(tournamentId, tournamentTitle, email);
    if (!res.duplicate) {
      setReminders((prev) => [res.reminder, ...prev]);
    }
    return { duplicate: res.duplicate, savedToCloud: res.savedToCloud };
  };

  const handleAddAlert = async (alert: TournamentAlert) => {
    setAlerts((prev) => [alert, ...prev]);
    await addRegionalAlert(alert);
  };

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-slate-900">
      {/* Top info strip */}
      <div className="bg-slate-900 px-4 py-2 text-center text-[11px] font-medium text-slate-200">
        <span className="inline-flex flex-wrap items-center justify-center gap-1.5">
          <Info className="h-3.5 w-3.5 text-orange-400" />
          <strong>
            Deutschlandweit · {stats.total} aktive Turniere in allen {stats.coveredStates} Bundesländern
          </strong>{' '}
          — Voll-Autopilot{lastAutoCheckLabel ? ` (geprüft am ${lastAutoCheckLabel})` : ''}: vergangene & ausgebuchte Turniere werden automatisch entfernt.
        </span>
      </div>

      {/* Main Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          {/* Logo & Region switcher */}
          <div className="flex items-center gap-3">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                updateFilters({ ...DEFAULT_FILTERS });
              }}
              className="flex items-center gap-2.5"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-orange-600 text-white shadow-sm">
                <Compass className="h-5 w-5" />
              </div>
              <div>
                <div className="font-display text-lg font-extrabold leading-none tracking-tight text-slate-900">
                  Volley<span className="text-orange-600">Radar</span>
                </div>
                <div className="mt-0.5 text-[11px] font-medium text-slate-500">
                  Turnierfinder · Alle 16 Bundesländer
                </div>
              </div>
            </a>

            {/* Expandable 16-State Region Switcher */}
            <div className="relative hidden md:block">
              <button
                type="button"
                onClick={() => setRegionMenuOpen((o) => !o)}
                className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-800 hover:bg-orange-100 cursor-pointer"
              >
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                {filters.state === 'all' ? 'Ganz Deutschland' : filters.state}
                <ChevronDown className="h-3.5 w-3.5" />
              </button>

              {regionMenuOpen && (
                <div className="absolute left-0 mt-2 max-h-[70vh] w-64 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
                  <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Bundesland wählen (16/16 aktiv)
                  </div>
                  {GERMAN_STATES.map((st) => {
                    const count =
                      st.id === 'all'
                        ? stats.total
                        : stateCounts[st.id] ?? 0;
                    const isSelected = filters.state === st.id;
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => {
                          updateFilters({ ...filters, state: st.id });
                          setRegionMenuOpen(false);
                        }}
                        className={`flex w-full items-center justify-between rounded-xl px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
                          isSelected
                            ? 'bg-orange-50 text-orange-800'
                            : 'text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <span>{st.name}</span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] ${
                            isSelected
                              ? 'bg-orange-200/80 text-orange-900'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Right CTAs */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setAlertOpen(true)}
              className="relative inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition-colors hover:border-orange-300 hover:bg-orange-50 hover:text-orange-700 cursor-pointer"
            >
              <Bell className="h-4 w-4 text-orange-600" />
              <span className="hidden sm:inline">Turnier-Alert</span>
              {alerts.length + reminders.length > 0 && (
                <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-orange-600 px-1 text-[10px] font-bold text-white">
                  {alerts.length + reminders.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setSubmitOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-orange-700 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Turnier melden</span>
            </button>
          </div>
        </div>
      </header>

      {/* Hero / Compact Intro */}
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6">
        <div className="mb-5 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            {activeStateSeo && (
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  updateFilters({ ...filters, state: 'all' });
                }}
                className="mb-1.5 inline-flex items-center gap-1 text-xs font-semibold text-orange-700 hover:text-orange-800 hover:underline"
              >
                ← Alle 16 Bundesländer anzeigen
              </a>
            )}
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Alle Volleyballturniere in{' '}
              <span className="text-orange-600">{activeRegionLabel}</span> an einem Ort.
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
              {activeStateSeo ? (
                activeStateSeo.intro
              ) : (
                <>
                  Freizeit-, Mixed-, Beach-, Rasen- & Verbandsturniere von Flensburg bis München – sofort mit{' '}
                  <strong className="font-semibold text-slate-800">
                    Voraussetzungen, Spielerpass-Check & Termin-Erinnerung per E-Mail
                  </strong>
                  .
                </>
              )}
            </p>
          </div>

          {/* Mini KPI strip */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <div className="rounded-xl border border-slate-200/80 bg-white px-3 py-2 shadow-2xs">
              <span className="font-extrabold text-slate-900">{stats.total}</span>{' '}
              <span className="text-slate-500">Turniere</span>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-white px-3 py-2 shadow-2xs">
              <span className="font-extrabold text-emerald-600">
                {stats.coveredStates}
              </span>{' '}
              <span className="text-slate-500">Bundesländer</span>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-white px-3 py-2 shadow-2xs">
              <span className="font-extrabold text-sky-600">
                {stats.confirmedCount}
              </span>{' '}
              <span className="text-slate-500">fixe Termine</span>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-white px-3 py-2 shadow-2xs">
              <span className="font-extrabold text-orange-600">
                {stats.noLicenseCount}
              </span>{' '}
              <span className="text-slate-500">ohne Pass</span>
            </div>
          </div>
        </div>

        {/* Filter Bar */}
        <FilterBar
          filters={filters}
          stateCounts={stateCounts}
          totalCount={stats.total}
          onChange={updateFilters}
          onReset={() => updateFilters(DEFAULT_FILTERS)}
          resultCount={filteredWithDistance.length}
        />

        {/* View switcher bar */}
        <div className="mt-4 flex items-center justify-between gap-3">
          <p className="text-xs text-slate-500">
            {originCityObj
              ? `Entfernungen berechnet ab ${originCityObj.name}${filters.radiusKm < 1000 ? ` (max. ${filters.radiusKm} km)` : ''}.`
              : 'Wähle oben einen Standort für Entfernungs- & Umkreissuche.'}
          </p>

          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-2xs">
            <button
              type="button"
              onClick={() => setViewMode('split')}
              className={`hidden lg:inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                viewMode === 'split'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <SplitSquareHorizontal className="h-3.5 w-3.5" />
              Liste + Karte
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LayoutList className="h-3.5 w-3.5" />
              Liste
            </button>
            <button
              type="button"
              onClick={() => setViewMode('map')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                viewMode === 'map'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <MapIcon className="h-3.5 w-3.5" />
              Karte
            </button>
          </div>
        </div>

        {/* Main Content: Split View / List / Map */}
        <main className="mt-4 pb-16">
          {viewMode === 'map' ? (
            <div className="h-[640px] w-full">
              <TournamentMap
                tournaments={visibleTournaments}
                selectedId={selectedTournament?.id ?? null}
                hoveredId={hoveredId}
                originCity={originCityObj}
                radiusKm={filters.radiusKm < 1000 ? filters.radiusKm : 0}
                regionFilter={filters.state}
                onSelect={(t) => setSelectedTournamentId(t.id)}
              />
            </div>
          ) : (
            <div
              className={`grid grid-cols-1 gap-6 ${
                viewMode === 'split' ? 'lg:grid-cols-12' : ''
              }`}
            >
              {/* Tournament cards column */}
              <div
                className={`space-y-3.5 ${
                  viewMode === 'split'
                    ? 'lg:col-span-7'
                    : 'grid grid-cols-1 gap-4 space-y-0 md:grid-cols-2'
                }`}
              >
                {filteredWithDistance.length === 0 ? (
                  <div className="col-span-full rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                    <h3 className="font-display text-base font-bold text-slate-900">
                      Keine Turniere für diese Filter gefunden
                    </h3>
                    <p className="mt-1 text-xs text-slate-500">
                      Vergrößere den Umkreis oder richte dir einen Turnier-Alert ein, um sofort informiert zu werden.
                    </p>
                    <div className="mt-4 flex justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateFilters(DEFAULT_FILTERS)}
                        className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 cursor-pointer"
                      >
                        Filter zurücksetzen
                      </button>
                      <button
                        type="button"
                        onClick={() => setAlertOpen(true)}
                        className="rounded-xl border border-orange-300 bg-orange-50 px-4 py-2 text-xs font-semibold text-orange-800 hover:bg-orange-100 cursor-pointer"
                      >
                        Turnier-Alert anlegen
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    {pagedItems.map(({ tournament, distanceKm }, idx) => (
                      <Fragment key={tournament.id}>
                        <TournamentCard
                          tournament={tournament}
                          distanceKm={distanceKm}
                          isSelected={selectedTournament?.id === tournament.id}
                          hasReminder={reminderSet.has(tournament.id)}
                          onSelect={() => setSelectedTournamentId(tournament.id)}
                          onHover={setHoveredId}
                        />
                        {idx === 3 && (
                          <div className="col-span-full">
                            <InFeedAffiliateCard variant="gear" />
                          </div>
                        )}
                        {idx === 9 && (
                          <div className="col-span-full">
                            <InFeedAffiliateCard variant="sponsor" />
                          </div>
                        )}
                      </Fragment>
                    ))}

                    {visibleLimit < filteredWithDistance.length && (
                      <div className="col-span-full pt-2 text-center">
                        <button
                          type="button"
                          onClick={() => setVisibleLimit((n) => n + PAGE_SIZE)}
                          className="inline-flex items-center gap-2 rounded-2xl border border-slate-300 bg-white px-6 py-3 text-xs font-bold text-slate-800 shadow-2xs transition-colors hover:border-orange-400 hover:bg-orange-50 hover:text-orange-700 cursor-pointer"
                        >
                          Weitere Turniere anzeigen ({pagedItems.length} von{' '}
                          {filteredWithDistance.length})
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* Sticky Map column (Split view) */}
              {viewMode === 'split' && (
                <div className="lg:col-span-5">
                  <div className="sticky top-[76px] h-[540px] lg:h-[calc(100vh-110px)]">
                    <TournamentMap
                      tournaments={visibleTournaments}
                      selectedId={selectedTournament?.id ?? null}
                      hoveredId={hoveredId}
                      originCity={originCityObj}
                      radiusKm={filters.radiusKm < 1000 ? filters.radiusKm : 0}
                      regionFilter={filters.state}
                      onSelect={(t) => setSelectedTournamentId(t.id)}
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Equipment Affiliate Showcase Section */}
          <EquipmentShowcaseSection />
        </main>
      </div>

      {/* Footer with 16-State SEO Directory, Admin & DB status */}
      <footer className="border-t border-slate-200 bg-white py-8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          {/* Crawlable 16-state directory links for Google & quick navigation */}
          <div className="mb-6 border-b border-slate-100 pb-6">
            <h2 className="font-display text-xs font-bold uppercase tracking-wider text-slate-400">
              Volleyballturniere nach Bundesland
            </h2>
            <nav
              aria-label="Volleyballturniere nach Bundesland"
              className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-4"
            >
              {STATE_SEO_LIST.map((entry) => {
                const count = stateCounts[entry.state] ?? 0;
                const isActive = filters.state === entry.state;
                return (
                  <a
                    key={entry.slug}
                    href={`/${entry.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      updateFilters({
                        ...filters,
                        state: entry.state,
                        originCity: entry.capitalCity,
                      });
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                      isActive
                        ? 'border-orange-300 bg-orange-50 text-orange-800'
                        : 'border-slate-200/80 bg-slate-50/50 text-slate-700 hover:border-orange-300 hover:bg-orange-50/50 hover:text-orange-700'
                    }`}
                  >
                    <span className="truncate">{entry.state}</span>
                    <span className="ml-2 shrink-0 rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-slate-600 ring-1 ring-slate-200/80">
                      {count}
                    </span>
                  </a>
                );
              })}
            </nav>
          </div>

          <div className="flex flex-col items-start justify-between gap-4 text-xs text-slate-500 sm:flex-row sm:items-center">
          <div>
            <div className="font-display text-sm font-extrabold text-slate-900">
              Volley<span className="text-orange-600">Radar</span> · Deutschlandweit
            </div>
            <p className="mt-0.5">
              Der Turnierfinder für Freizeit-, Mixed-, Beach-, Rasen- & Vereinsteams in allen 16 Bundesländern.
              {(hiddenExpiredCount > 0 || hiddenFullCount > 0) && (
                <span className="ml-1 text-slate-400">
                  (Automatisch ausgeblendet: {hiddenExpiredCount} vergangene, {hiddenFullCount} ausgebuchte)
                </span>
              )}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 font-medium">
            <button
              type="button"
              onClick={() => setSubmitOpen(true)}
              className="hover:text-orange-600 cursor-pointer"
            >
              Turnier eintragen
            </button>
            <button
              type="button"
              onClick={() => setAlertOpen(true)}
              className="hover:text-orange-600 cursor-pointer"
            >
              Turnier-Alert
            </button>
            <button
              type="button"
              onClick={() => setAdminOpen(true)}
              className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 font-semibold text-slate-700 hover:bg-slate-200 cursor-pointer"
            >
              <Database className="h-3.5 w-3.5 text-orange-600" />
              Admin ({isSupabaseConfigured ? 'Cloud DB' : 'Lokal'})
            </button>
            <span className="text-slate-300">|</span>
            <button
              type="button"
              onClick={() => setLegalMode('impressum')}
              className="hover:text-orange-600 cursor-pointer"
            >
              Impressum
            </button>
            <button
              type="button"
              onClick={() => setLegalMode('datenschutz')}
              className="hover:text-orange-600 cursor-pointer"
            >
              Datenschutz
            </button>
          </div>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <TournamentDetailModal
        tournament={selectedTournament}
        distanceKm={selectedDistance}
        reminders={reminders}
        onClose={() => setSelectedTournamentId(null)}
        onSubscribeReminder={handleSubscribeReminder}
      />

      <SubmitTournamentModal
        open={submitOpen}
        onClose={() => setSubmitOpen(false)}
        onAddTournament={handleAddTournament}
      />

      <AlertModal
        open={alertOpen}
        alerts={alerts}
        onClose={() => setAlertOpen(false)}
        onAddAlert={(a) => void handleAddAlert(a)}
        onDeleteAlert={(id) => setAlerts(deleteRegionalAlert(id))}
      />

      <AdminModal
        open={adminOpen}
        tournaments={allMergedTournaments}
        userTournaments={userTournaments}
        pendingSubmissions={pendingSubmissions}
        reminders={reminders}
        alerts={alerts}
        liveChecks={liveChecks}
        onClose={() => setAdminOpen(false)}
        onConfirmTournamentDate={(tournamentId, newDate, startTime) => {
          const next = saveDateOverride(tournamentId, {
            date: newDate,
            startTime,
            dateConfirmed: true,
            registrationStatus: 'open',
          });
          setDateOverrides(next);
        }}
        onMarkRemindersNotified={(tournamentId) =>
          setReminders(markRemindersNotified(tournamentId))
        }
        onDeleteReminder={(id) => setReminders(deleteReminder(id))}
        onDeleteUserTournament={(id) =>
          setUserTournaments(deleteLocalSubmittedTournament(id))
        }
        onApprovePending={(id) => {
          const res = approvePendingSubmission(id);
          setPendingSubmissions(res.pending);
          if (res.approvedItem) {
            setUserTournaments((prev) => [res.approvedItem!, ...prev]);
          }
        }}
        onRejectPending={(id) =>
          setPendingSubmissions(rejectPendingSubmission(id))
        }
      />

      <LegalModal mode={legalMode} onClose={() => setLegalMode(null)} />
    </div>
  );
}

export default App;
