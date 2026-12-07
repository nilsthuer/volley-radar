import { CheckCircle2, PlusCircle, Sparkles, X } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { findCityByNameOrZip, THURINGIA_CITIES } from '../data/thuringiaCities';
import type {
  Category,
  Format,
  Level,
  Surface,
  Tournament,
} from '../types/tournament';

interface SubmitTournamentModalProps {
  open: boolean;
  onClose: () => void;
  onAddTournament: (tournament: Tournament) => void;
}

export function SubmitTournamentModal({
  open,
  onClose,
  onAddTournament,
}: SubmitTournamentModalProps) {
  const [title, setTitle] = useState('');
  const [organizer, setOrganizer] = useState('');
  const [date, setDate] = useState('2027-02-14');
  const [startTime, setStartTime] = useState('09:30');
  const [cityName, setCityName] = useState('Erfurt');
  const [venue, setVenue] = useState('');
  const [surface, setSurface] = useState<Surface>('halle');
  const [category, setCategory] = useState<Category>('mixed');
  const [format, setFormat] = useState<Format>('6v6');
  const [level, setLevel] = useState<Level>('hobby');
  const [licenseRequired, setLicenseRequired] = useState(false);
  const [genderRule, setGenderRule] = useState('Mindestens 2 Frauen auf dem Feld');
  const [entryFeeEuro, setEntryFeeEuro] = useState('35');
  const [maxTeams, setMaxTeams] = useState('16');
  const [registrationUrl, setRegistrationUrl] = useState('');
  const [description, setDescription] = useState('');
  const [featuredPreview, setFeaturedPreview] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  if (!open) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cityInfo = findCityByNameOrZip(cityName) ?? THURINGIA_CITIES[0];

    // Slight jitter so pins in the same city don't sit on the exact same pixel
    const jitterLat = (Math.random() - 0.5) * 0.012;
    const jitterLng = (Math.random() - 0.5) * 0.016;

    const parsedMax = Math.max(4, Number(maxTeams) || 12);
    const parsedFee = Math.max(0, Number(entryFeeEuro) || 0);

    const newTournament: Tournament = {
      id: `user-${Date.now()}`,
      title: title.trim(),
      organizer: organizer.trim() || 'Freizeitgruppe / Verein',
      date,
      dateConfirmed: true,
      startTime,
      city: cityInfo.name,
      zip: cityInfo.zip,
      state: cityInfo.state,
      venue: venue.trim() || `Sporthalle ${cityInfo.name}`,
      address: `${venue.trim() || 'Sporthalle'}, ${cityInfo.zip} ${cityInfo.name}`,
      lat: cityInfo.lat + jitterLat,
      lng: cityInfo.lng + jitterLng,
      surface,
      category,
      format,
      level,
      levelDetails:
        level === 'hobby'
          ? 'Freizeit- & Hobbyteams'
          : level === 'ambitioniert'
            ? 'Ambitionierte Freizeit- bis Bezirksklasse-Teams'
            : 'Verbands- & Ligabetrieb',
      licenseRequired,
      licenseNote: licenseRequired
        ? 'Spielerpass / Verbandslizenz erforderlich.'
        : 'Kein Spielerpass oder Vereinsmitgliedschaft erforderlich.',
      genderRule: category === 'mixed' ? genderRule.trim() || undefined : undefined,
      ageRule: category === 'jugend' ? 'Jugend-Altersklasse' : 'Ab 16 Jahren',
      entryFeeEuro: parsedFee,
      feeNote: 'pro Team',
      maxTeams: parsedMax,
      registeredTeams: 1,
      registrationStatus: 'open',
      registrationDeadline: date,
      registrationUrl: registrationUrl.trim() || 'https://www.tv-v.de',
      sourceName: 'Direkt gemeldet',
      description:
        description.trim() ||
        'Neu eingetragenes Volleyballturnier aus der Thüringer Community.',
      highlights: ['Direkt über VolleyRadar gemeldet'],
      refereeRule: 'Nach Turnierplan / gegenseitiges Pfeifen.',
      catering: 'Infos beim Veranstalter.',
      featured: featuredPreview,
      userSubmitted: true,
    };

    onAddTournament(newTournament);
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setTitle('');
      setOrganizer('');
      setVenue('');
      setDescription('');
      setFeaturedPreview(false);
      onClose();
    }, 1100);
  };

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-slate-950/60 p-3 sm:p-6 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white/95 px-6 py-4 backdrop-blur">
          <div>
            <h2 className="font-display flex items-center gap-2 text-lg font-extrabold text-slate-900">
              <PlusCircle className="h-5 w-5 text-orange-600" />
              Turnier kostenlos eintragen
            </h2>
            <p className="text-xs text-slate-500">
              Erscheint im Prototyp sofort live in der Liste & auf der Karte.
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

        {submitted ? (
          <div className="flex flex-col items-center justify-center p-12 text-center">
            <CheckCircle2 className="h-12 w-12 text-emerald-500" />
            <h3 className="font-display mt-3 text-lg font-bold text-slate-900">
              Turnier wurde eingetragen!
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              Es ist jetzt direkt in der Übersicht und auf der Thüringen-Karte sichtbar.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 p-6">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Turniername *
              </label>
              <input
                required
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="z. B. Erfurter Oster-Mixed-Turnier"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Verein / Veranstalter *
                </label>
                <input
                  required
                  type="text"
                  value={organizer}
                  onChange={(e) => setOrganizer(e.target.value)}
                  placeholder="z. B. SV Erfurt Nord"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-orange-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Stadt (Thüringen / Sachsen) *
                </label>
                <select
                  value={cityName}
                  onChange={(e) => setCityName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-orange-500 focus:outline-none"
                >
                  <optgroup label="Thüringen">
                    {THURINGIA_CITIES.filter((c) => c.state === 'Thüringen').map((c) => (
                      <option key={c.name} value={c.name}>
                        {c.name} ({c.zip})
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="Sachsen">
                    {THURINGIA_CITIES.filter((c) => c.state === 'Sachsen').map((c) => (
                      <option key={c.name} value={c.name}>
                        {c.name} ({c.zip})
                      </option>
                    ))}
                  </optgroup>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Datum *
                </label>
                <input
                  required
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Startzeit
                </label>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Halle / Anlage
                </label>
                <input
                  type="text"
                  value={venue}
                  onChange={(e) => setVenue(e.target.value)}
                  placeholder="z. B. Riethsporthalle"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Belag
                </label>
                <select
                  value={surface}
                  onChange={(e) => setSurface(e.target.value as Surface)}
                  className="w-full rounded-xl border border-slate-200 px-2.5 py-2 text-xs font-medium"
                >
                  <option value="halle">Halle</option>
                  <option value="beach-outdoor">Beach (Outdoor)</option>
                  <option value="beach-indoor">Indoor-Beach</option>
                  <option value="rasen">Rasen</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Kategorie
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as Category)}
                  className="w-full rounded-xl border border-slate-200 px-2.5 py-2 text-xs font-medium"
                >
                  <option value="mixed">Mixed</option>
                  <option value="damen">Damen</option>
                  <option value="herren">Herren</option>
                  <option value="jugend">Jugend</option>
                  <option value="senioren">Senioren</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Format
                </label>
                <select
                  value={format}
                  onChange={(e) => setFormat(e.target.value as Format)}
                  className="w-full rounded-xl border border-slate-200 px-2.5 py-2 text-xs font-medium"
                >
                  <option value="6v6">6 vs 6</option>
                  <option value="4v4">4 vs 4</option>
                  <option value="3v3">3 vs 3</option>
                  <option value="2v2">2 vs 2</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Niveau
                </label>
                <select
                  value={level}
                  onChange={(e) => setLevel(e.target.value as Level)}
                  className="w-full rounded-xl border border-slate-200 px-2.5 py-2 text-xs font-medium"
                >
                  <option value="hobby">Hobby/Freizeit</option>
                  <option value="ambitioniert">Ambitioniert</option>
                  <option value="verband">Verband/Liga</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Startgeld (€ / Team)
                </label>
                <input
                  type="number"
                  min={0}
                  value={entryFeeEuro}
                  onChange={(e) => setEntryFeeEuro(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Max. Teams
                </label>
                <input
                  type="number"
                  min={4}
                  value={maxTeams}
                  onChange={(e) => setMaxTeams(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
              <div className="flex items-end pb-1.5">
                <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
                  <input
                    type="checkbox"
                    checked={licenseRequired}
                    onChange={(e) => setLicenseRequired(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-orange-600 focus:ring-orange-500"
                  />
                  Spielerpass / Lizenz nötig
                </label>
              </div>
            </div>

            {category === 'mixed' && (
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Mixed-Regel (Voraussetzung)
                </label>
                <input
                  type="text"
                  value={genderRule}
                  onChange={(e) => setGenderRule(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                />
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Link zur Ausschreibung / Anmeldung
              </label>
              <input
                type="url"
                value={registrationUrl}
                onChange={(e) => setRegistrationUrl(e.target.value)}
                placeholder="https://euer-verein.de/turnier"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Kurzbeschreibung & Infos
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Spielmodus, Verpflegung, Besonderheiten …"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>

            {/* Monetization Preview Option */}
            <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-orange-200 bg-orange-50/70 p-3.5">
              <input
                type="checkbox"
                checked={featuredPreview}
                onChange={(e) => setFeaturedPreview(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-orange-300 text-orange-600"
              />
              <div className="text-xs">
                <div className="flex items-center gap-1.5 font-bold text-slate-900">
                  <Sparkles className="h-3.5 w-3.5 text-orange-600" />
                  Als „Top-Turnier“ hervorheben (Monetarisierungs-Vorschau: später z. B. 19 €)
                </div>
                <p className="mt-0.5 text-slate-600">
                  Wird ganz oben angepinnt, orange auf der Karte markiert & im Turnier-Alert besonders hervorgehoben. Im Prototyp kostenlos testbar!
                </p>
              </div>
            </label>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Abbrechen
              </button>
              <button
                type="submit"
                className="rounded-xl bg-orange-600 px-5 py-2.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-orange-700 cursor-pointer"
              >
                Turnier veröffentlichen
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
