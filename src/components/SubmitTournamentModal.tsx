import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  PlusCircle,
  SearchCheck,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { type FormEvent, useState } from 'react';
import {
  ALL_STATE_NAMES,
  findCityByNameOrZip,
  GERMANY_CITIES,
} from '../data/germanyCities';
import {
  type VerifyTournamentResult,
  verifyTournamentUrl,
} from '../services/dataService';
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
  onAddTournament: (tournament: Tournament, autoApproved: boolean) => Promise<void>;
}

export function SubmitTournamentModal({
  open,
  onClose,
  onAddTournament,
}: SubmitTournamentModalProps) {
  const [registrationUrl, setRegistrationUrl] = useState('');
  const [title, setTitle] = useState('');
  const [organizer, setOrganizer] = useState('');
  const [date, setDate] = useState('2027-03-14');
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
  const [contactEmail, setContactEmail] = useState('');
  const [description, setDescription] = useState('');
  const [featuredPreview, setFeaturedPreview] = useState(false);

  const [checking, setChecking] = useState(false);
  const [verification, setVerification] = useState<VerifyTournamentResult | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [outcome, setOutcome] = useState<'auto_live' | 'pending_review' | null>(null);

  if (!open) return null;

  const resetForm = () => {
    setRegistrationUrl('');
    setTitle('');
    setOrganizer('');
    setVenue('');
    setContactEmail('');
    setDescription('');
    setFeaturedPreview(false);
    setVerification(null);
    setOutcome(null);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleAutoInspectUrl = async () => {
    if (!registrationUrl.trim()) return;
    setChecking(true);
    const res = await verifyTournamentUrl({
      url: registrationUrl.trim(),
      title: title.trim(),
      organizer: organizer.trim(),
      city: cityName,
      date,
    });
    setVerification(res);

    // Auto-fill detected values if fields are still default/empty
    if (res.reachable) {
      if (!title.trim() && res.extracted.pageTitle) {
        setTitle(res.extracted.pageTitle.slice(0, 80));
      }
      if (res.extracted.foundDates.length > 0) {
        setDate(res.extracted.foundDates[0]);
      }
      if (res.extracted.detectedSurface) {
        setSurface(res.extracted.detectedSurface);
      }
      if (res.extracted.detectedCategory) {
        setCategory(res.extracted.detectedCategory);
      }
      if (res.extracted.detectedFeeEuro !== null) {
        setEntryFeeEuro(String(res.extracted.detectedFeeEuro));
      }
      if (!contactEmail.trim() && res.extracted.contactEmail) {
        setContactEmail(res.extracted.contactEmail);
      }
    }
    setChecking(false);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    // Always run live verification against the provided URL before deciding auto-publish
    let finalCheck = verification;
    if (registrationUrl.trim()) {
      finalCheck = await verifyTournamentUrl({
        url: registrationUrl.trim(),
        title: title.trim(),
        organizer: organizer.trim(),
        city: cityName,
        date,
      });
      setVerification(finalCheck);
    }

    const autoApproved = Boolean(finalCheck?.autoApproved);
    const cityInfo = findCityByNameOrZip(cityName) ?? GERMANY_CITIES[0];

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
      feeNote: parsedFee > 0 ? 'pro Team' : 'Laut Ausschreibung',
      maxTeams: parsedMax,
      registrationStatus: finalCheck?.extracted.detectedStatus ?? 'open',
      registrationDeadline: date,
      registrationUrl: registrationUrl.trim() || 'https://www.volleyball-verband.de',
      contactEmail: contactEmail.trim() || undefined,
      sourceName: autoApproved
        ? `✓ Automatisch verifiziert (${finalCheck?.score ?? 80}%)`
        : 'Eingereicht (Prüfung ausstehend)',
      description:
        description.trim() ||
        'Neu gemeldetes Volleyballturnier aus der VolleyRadar-Community.',
      highlights: autoApproved
        ? [
            `Echtheit per Auto-Check bestätigt (${finalCheck?.score ?? 80} Punkte)`,
            'Wird täglich automatisch auf Aktualität geprüft',
          ]
        : ['Über VolleyRadar eingereicht'],
      refereeRule: 'Nach Turnierplan / gegenseitiges Pfeifen.',
      catering: 'Infos beim Veranstalter.',
      featured: featuredPreview,
      userSubmitted: true,
    };

    await onAddTournament(newTournament, autoApproved);
    setSubmitting(false);
    setOutcome(autoApproved ? 'auto_live' : 'pending_review');
  };

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-slate-950/60 p-3 sm:p-6 backdrop-blur-xs"
      onClick={handleClose}
    >
      <div
        className="relative max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white/95 px-6 py-4 backdrop-blur">
          <div>
            <h2 className="font-display flex items-center gap-2 text-lg font-extrabold text-slate-900">
              <PlusCircle className="h-5 w-5 text-orange-600" />
              Turnier kostenlos melden (mit Auto-Check)
            </h2>
            <p className="text-xs text-slate-500">
              Unser Prüfmechanismus verifiziert deinen Link automatisch – bestätigte Turniere gehen sofort live!
            </p>
          </div>
          <button
            onClick={handleClose}
            aria-label="Schließen"
            className="rounded-full bg-slate-100 p-2 text-slate-600 hover:bg-slate-200 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {outcome ? (
          <div className="flex flex-col items-center justify-center p-10 text-center">
            {outcome === 'auto_live' ? (
              <>
                <CheckCircle2 className="h-12 w-12 text-emerald-500" />
                <h3 className="font-display mt-3 text-lg font-bold text-slate-900">
                  Automatisch verifiziert & sofort live!
                </h3>
                <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-600">
                  Unser Prüfmechanismus hat die offizielle Ausschreibung bestätigt (Score:{' '}
                  <strong>{verification?.score ?? 80}/100</strong>). Dein Turnier ist ab sofort für alle
                  Besucher auf der Deutschland-Karte sichtbar und wird täglich automatisch auf Updates geprüft.
                </p>
              </>
            ) : (
              <>
                <AlertTriangle className="h-12 w-12 text-amber-500" />
                <h3 className="font-display mt-3 text-lg font-bold text-slate-900">
                  Eingereicht – wartet auf kurze Freigabe
                </h3>
                <p className="mt-1.5 max-w-md text-xs leading-relaxed text-slate-600">
                  Die angegebene Seite konnte nicht eindeutig automatisch verifiziert werden (z. B. fehlender
                  Volleyball-Nachweis oder Bot-Schutz der Vereinsseite). Dein Turnier wurde sicher gespeichert und
                  wird im Admin-Bereich kurz geprüft und freigeschaltet.
                </p>
              </>
            )}

            <button
              type="button"
              onClick={handleClose}
              className="mt-6 rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white hover:bg-orange-600 cursor-pointer"
            >
              Schließen & weiterstöbern
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 p-6">
            {/* Official URL + Auto-Verify & Prefill */}
            <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-3.5">
              <label className="mb-1 flex items-center gap-1.5 text-xs font-bold text-slate-900">
                <ShieldCheck className="h-4 w-4 text-sky-600" />
                Offizieller Link zur Ausschreibung / Vereinsseite *
              </label>
              <p className="mb-2 text-[11px] text-slate-600">
                Füge den Link ein und klicke auf „Auto-Prüfen“ – wir testen die Echtheit & füllen Datum, Belag und
                Startgeld nach Möglichkeit direkt aus!
              </p>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  required
                  type="url"
                  value={registrationUrl}
                  onChange={(e) => {
                    setRegistrationUrl(e.target.value);
                    if (verification) setVerification(null);
                  }}
                  placeholder="https://euer-verein.de/volleyball-turnier"
                  className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium focus:border-sky-600 focus:outline-none"
                />
                <button
                  type="button"
                  disabled={checking || !registrationUrl.trim()}
                  onClick={() => void handleAutoInspectUrl()}
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-sky-600 px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-sky-700 disabled:opacity-50 cursor-pointer"
                >
                  {checking ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <SearchCheck className="h-3.5 w-3.5" />
                  )}
                  {checking ? 'Prüfe Seite …' : 'Auto-Prüfen'}
                </button>
              </div>

              {verification && (
                <div
                  className={`mt-2.5 rounded-xl p-2.5 text-[11px] ${
                    verification.autoApproved
                      ? 'bg-emerald-50 text-emerald-900 ring-1 ring-emerald-200'
                      : 'bg-amber-50 text-amber-900 ring-1 ring-amber-200'
                  }`}
                >
                  <div className="flex items-center justify-between font-bold">
                    <span>
                      {verification.autoApproved
                        ? '✓ Echtheit bestätigt — geht beim Absenden sofort live!'
                        : '⚠ Nicht eindeutig bestätigt — wird zur manuellen Freigabe vorgemerkt'}
                    </span>
                    <span>Score: {verification.score}/100</span>
                  </div>
                  {verification.reasons.length > 0 && (
                    <ul className="mt-1 space-y-0.5 text-emerald-800">
                      {verification.reasons.map((r) => (
                        <li key={r}>• {r}</li>
                      ))}
                    </ul>
                  )}
                  {verification.warnings.length > 0 && (
                    <ul className="mt-1 space-y-0.5 text-amber-800">
                      {verification.warnings.map((w) => (
                        <li key={w}>• {w}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>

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
                  placeholder="z. B. HSV Weimar e.V."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-orange-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Stadt (ganz Deutschland) *
                </label>
                <select
                  value={cityName}
                  onChange={(e) => setCityName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-orange-500 focus:outline-none"
                >
                  {ALL_STATE_NAMES.map((st) => {
                    const cities = GERMANY_CITIES.filter((c) => c.state === st);
                    if (cities.length === 0) return null;
                    return (
                      <optgroup key={st} label={st}>
                        {cities.map((c) => (
                          <option key={`${st}-${c.name}`} value={c.name}>
                            {c.name} ({c.zip})
                          </option>
                        ))}
                      </optgroup>
                    );
                  })}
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

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Kontakt-E-Mail (optional)
                </label>
                <input
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="turnier@verein.de"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Kurzbeschreibung
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Spielmodus, Verpflegung, Besonderheiten …"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                />
              </div>
            </div>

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
                  Als „Top-Turnier“ hervorheben (Partner-Option: ab 19 €)
                </div>
                <p className="mt-0.5 text-slate-600">
                  Wird ganz oben angepinnt & orange auf der Karte markiert.
                </p>
              </div>
            </label>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={handleClose}
                className="rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Abbrechen
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-1.5 rounded-xl bg-orange-600 px-5 py-2.5 text-xs font-bold text-white shadow-xs transition-colors hover:bg-orange-700 disabled:opacity-60 cursor-pointer"
              >
                {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {submitting ? 'Prüfe & speichere …' : 'Prüfen & einreichen'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
