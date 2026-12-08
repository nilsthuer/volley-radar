import {
  MapPin,
  RotateCcw,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import {
  ALL_STATE_NAMES,
  GERMANY_CITIES,
} from '../data/germanyCities';
import type {
  Category,
  FilterState,
  Format,
  GermanState,
  Level,
  Surface,
} from '../types/tournament';

interface FilterBarProps {
  filters: FilterState;
  stateCounts: Record<string, number>;
  totalCount: number;
  onChange: (next: FilterState) => void;
  onReset: () => void;
  resultCount: number;
}

const SURFACE_OPTIONS: Array<{ value: Surface | 'all'; label: string }> = [
  { value: 'all', label: 'Alle Beläge' },
  { value: 'halle', label: 'Halle' },
  { value: 'beach-outdoor', label: 'Beach (Outdoor)' },
  { value: 'beach-indoor', label: 'Indoor-Beach' },
  { value: 'rasen', label: 'Rasen' },
];

const CATEGORY_OPTIONS: Array<{ value: Category | 'all'; label: string }> = [
  { value: 'all', label: 'Alle Kategorien' },
  { value: 'mixed', label: 'Mixed' },
  { value: 'damen', label: 'Damen' },
  { value: 'herren', label: 'Herren' },
  { value: 'jugend', label: 'Jugend' },
  { value: 'senioren', label: 'Senioren' },
];

const FORMAT_OPTIONS: Array<{ value: Format | 'all'; label: string }> = [
  { value: 'all', label: 'Alle Formate' },
  { value: '6v6', label: '6 vs 6' },
  { value: '4v4', label: '4 vs 4' },
  { value: '3v3', label: '3 vs 3' },
  { value: '2v2', label: '2 vs 2' },
];

const LEVEL_OPTIONS: Array<{ value: Level | 'all'; label: string }> = [
  { value: 'all', label: 'Alle Niveaus' },
  { value: 'hobby', label: 'Hobby & Freizeit' },
  { value: 'ambitioniert', label: 'Ambitioniert' },
  { value: 'verband', label: 'Verband & Liga' },
];

export function FilterBar({
  filters,
  stateCounts,
  totalCount,
  onChange,
  onReset,
  resultCount,
}: FilterBarProps) {
  const hasActiveFilters =
    filters.query.trim() !== '' ||
    filters.state !== 'all' ||
    filters.surface !== 'all' ||
    filters.category !== 'all' ||
    filters.format !== 'all' ||
    filters.level !== 'all' ||
    filters.onlyNoLicense ||
    filters.onlyOpen ||
    filters.onlyConfirmedDates ||
    (filters.originCity !== '' && filters.radiusKm < 1000);

  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs">
      {/* Row 1: Search + Location Radius */}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
        <div className="relative lg:col-span-5">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={filters.query}
            onChange={(e) => onChange({ ...filters, query: e.target.value })}
            placeholder="Suche nach Turnier, Verein, Stadt, Bundesland oder PLZ …"
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20"
          />
        </div>

        <div className="relative lg:col-span-4">
          <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-orange-600" />
          <select
            value={filters.originCity}
            onChange={(e) =>
              onChange({
                ...filters,
                originCity: e.target.value,
                sortBy: e.target.value
                  ? filters.sortBy
                  : filters.sortBy === 'distance'
                    ? 'date'
                    : filters.sortBy,
              })
            }
            className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-10 pr-8 text-sm font-medium text-slate-800 focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20"
          >
            <option value="">Standort wählen (für Entfernung)</option>
            {ALL_STATE_NAMES.map((stateName) => {
              const cities = GERMANY_CITIES.filter((c) => c.state === stateName);
              if (cities.length === 0) return null;
              return (
                <optgroup key={stateName} label={stateName}>
                  {cities.map((city) => (
                    <option key={`${stateName}-${city.name}`} value={city.name}>
                      Ab {city.name} ({city.zip})
                    </option>
                  ))}
                </optgroup>
              );
            })}
          </select>
        </div>

        <div className="lg:col-span-3">
          <select
            disabled={!filters.originCity}
            value={filters.radiusKm}
            onChange={(e) =>
              onChange({ ...filters, radiusKm: Number(e.target.value) })
            }
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm font-medium text-slate-800 disabled:cursor-not-allowed disabled:opacity-50 focus:border-orange-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20"
          >
            <option value={1000}>Alle Entfernungen (DE)</option>
            <option value={25}>Umkreis 25 km</option>
            <option value={50}>Umkreis 50 km</option>
            <option value={80}>Umkreis 80 km</option>
            <option value={120}>Umkreis 120 km</option>
            <option value={200}>Umkreis 200 km</option>
            <option value={350}>Umkreis 350 km</option>
          </select>
        </div>
      </div>

      {/* Row 2: Dropdown filters */}
      <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
        <select
          value={filters.state}
          onChange={(e) =>
            onChange({
              ...filters,
              state: e.target.value as 'all' | GermanState,
            })
          }
          className="rounded-xl border border-orange-200 bg-orange-50/60 px-3 py-2 text-xs font-bold text-orange-900 focus:border-orange-500 focus:outline-none"
        >
          <option value="all">Ganz Deutschland ({totalCount})</option>
          {ALL_STATE_NAMES.map((st) => (
            <option key={st} value={st}>
              {st} ({stateCounts[st] ?? 0})
            </option>
          ))}
        </select>

        <select
          value={filters.surface}
          onChange={(e) =>
            onChange({ ...filters, surface: e.target.value as Surface | 'all' })
          }
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-orange-500 focus:outline-none"
        >
          {SURFACE_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <select
          value={filters.category}
          onChange={(e) =>
            onChange({ ...filters, category: e.target.value as Category | 'all' })
          }
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-orange-500 focus:outline-none"
        >
          {CATEGORY_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <select
          value={filters.format}
          onChange={(e) =>
            onChange({ ...filters, format: e.target.value as Format | 'all' })
          }
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-orange-500 focus:outline-none"
        >
          {FORMAT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <select
          value={filters.level}
          onChange={(e) =>
            onChange({ ...filters, level: e.target.value as Level | 'all' })
          }
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-orange-500 focus:outline-none"
        >
          {LEVEL_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <select
          value={filters.sortBy}
          onChange={(e) =>
            onChange({
              ...filters,
              sortBy: e.target.value as FilterState['sortBy'],
            })
          }
          className="col-span-2 sm:col-span-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 focus:border-orange-500 focus:outline-none"
        >
          <option value="date">Sortierung: Nächstes Datum</option>
          {filters.originCity && <option value="distance">Sortierung: Entfernung</option>}
          <option value="fee">Sortierung: Startgeld</option>
        </select>
      </div>

      {/* Row 3: Quick prerequisite toggles & result count */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Schnellfilter:
          </span>

          <button
            type="button"
            onClick={() =>
              onChange({ ...filters, onlyNoLicense: !filters.onlyNoLicense })
            }
            className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
              filters.onlyNoLicense
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            ✓ Kein Spielerpass nötig
          </button>

          <button
            type="button"
            onClick={() => onChange({ ...filters, onlyOpen: !filters.onlyOpen })}
            className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
              filters.onlyOpen
                ? 'bg-orange-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            ✓ Anmeldung aktiv
          </button>

          <button
            type="button"
            onClick={() =>
              onChange({
                ...filters,
                onlyConfirmedDates: !filters.onlyConfirmedDates,
              })
            }
            className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
              filters.onlyConfirmedDates
                ? 'bg-sky-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            ✓ Nur fixe Termine
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              Zurücksetzen
            </button>
          )}
        </div>

        <div className="text-xs font-semibold text-slate-600">
          <span className="text-slate-900">{resultCount}</span>{' '}
          {resultCount === 1 ? 'Turnier gefunden' : 'Turniere gefunden'}
        </div>
      </div>
    </section>
  );
}
