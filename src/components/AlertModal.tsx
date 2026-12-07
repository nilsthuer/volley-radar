import { Bell, CheckCircle2, Trash2, X } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { THURINGIA_CITIES } from '../data/thuringiaCities';
import type { Category, Surface, TournamentAlert } from '../types/tournament';
import { CATEGORY_LABELS, SURFACE_SHORT } from '../utils/formatters';

interface AlertModalProps {
  open: boolean;
  alerts: TournamentAlert[];
  onClose: () => void;
  onAddAlert: (alert: TournamentAlert) => void;
  onDeleteAlert: (id: string) => void;
}

const ALL_SURFACES: Surface[] = ['halle', 'beach-outdoor', 'beach-indoor', 'rasen'];
const ALL_CATEGORIES: Category[] = ['mixed', 'damen', 'herren', 'jugend', 'senioren'];

export function AlertModal({
  open,
  alerts,
  onClose,
  onAddAlert,
  onDeleteAlert,
}: AlertModalProps) {
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('Erfurt');
  const [radiusKm, setRadiusKm] = useState(50);
  const [surfaces, setSurfaces] = useState<Surface[]>(['halle', 'beach-outdoor']);
  const [categories, setCategories] = useState<Category[]>(['mixed']);
  const [onlyNoLicense, setOnlyNoLicense] = useState(true);
  const [savedFeedback, setSavedFeedback] = useState(false);

  if (!open) return null;

  const toggleSurface = (s: Surface) => {
    setSurfaces((prev) =>
      prev.includes(s) ? (prev.length > 1 ? prev.filter((x) => x !== s) : prev) : [...prev, s]
    );
  };

  const toggleCategory = (c: Category) => {
    setCategories((prev) =>
      prev.includes(c) ? (prev.length > 1 ? prev.filter((x) => x !== c) : prev) : [...prev, c]
    );
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    onAddAlert({
      id: `alert-${Date.now()}`,
      email: email.trim(),
      city,
      radiusKm,
      surfaces,
      categories,
      onlyNoLicense,
      createdAt: new Date().toISOString(),
    });
    setEmail('');
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 2500);
  };

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-slate-950/60 p-3 sm:p-6 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2 className="font-display flex items-center gap-2 text-lg font-extrabold text-slate-900">
              <Bell className="h-5 w-5 text-orange-600" />
              Turnier-Alert einrichten
            </h2>
            <p className="text-xs text-slate-500">
              Kein Turnier in deiner Region mehr verpassen – bevor es ausgebucht ist.
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Schließen"
            className="rounded-full bg-slate-100 p-2 text-slate-600 hover:bg-slate-200 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5 p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Dein Standort
                </label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                >
                  <optgroup label="Thüringen">
                    {THURINGIA_CITIES.filter((c) => c.state === 'Thüringen').map((c) => (
                      <option key={c.name} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Sachsen">
                    {THURINGIA_CITIES.filter((c) => c.state === 'Sachsen').map((c) => (
                      <option key={c.name} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </optgroup>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Max. Entfernung: <strong>{radiusKm} km</strong>
                </label>
                <input
                  type="range"
                  min={20}
                  max={150}
                  step={10}
                  value={radiusKm}
                  onChange={(e) => setRadiusKm(Number(e.target.value))}
                  className="mt-2 w-full accent-orange-600"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Welche Beläge?
              </label>
              <div className="flex flex-wrap gap-1.5">
                {ALL_SURFACES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => toggleSurface(s)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                      surfaces.includes(s)
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {SURFACE_SHORT[s]}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Welche Kategorien?
              </label>
              <div className="flex flex-wrap gap-1.5">
                {ALL_CATEGORIES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => toggleCategory(c)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                      categories.includes(c)
                        ? 'bg-orange-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {CATEGORY_LABELS[c]}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={onlyNoLicense}
                onChange={(e) => setOnlyNoLicense(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-orange-600"
              />
              Nur Turniere ohne Spielerpass / Verbandslizenz
            </label>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                E-Mail-Adresse *
              </label>
              <div className="flex gap-2">
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="dein.name@beispiel.de"
                  className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-xl bg-orange-600 px-4 py-2 text-xs font-bold text-white hover:bg-orange-700 cursor-pointer"
                >
                  Aktivieren
                </button>
              </div>
            </div>

            {savedFeedback && (
              <div className="flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                Turnier-Alert lokal gespeichert! (Im Live-Betrieb versenden wir hier automatische E-Mails.)
              </div>
            )}
          </form>

          {alerts.length > 0 && (
            <div className="border-t border-slate-100 pt-4">
              <h3 className="mb-2 text-xs font-bold uppercase tracking-wide text-slate-500">
                Deine aktiven Alerts ({alerts.length})
              </h3>
              <ul className="space-y-2">
                {alerts.map((a) => (
                  <li
                    key={a.id}
                    className="flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs"
                  >
                    <div>
                      <div className="font-semibold text-slate-800">
                        {a.city} (+{a.radiusKm} km) · {a.categories.map((c) => CATEGORY_LABELS[c]).join(', ')}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {a.email} · {a.surfaces.map((s) => SURFACE_SHORT[s]).join(', ')}
                        {a.onlyNoLicense ? ' · ohne Lizenz' : ''}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteAlert(a.id)}
                      aria-label="Alert entfernen"
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200 hover:text-red-600 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
