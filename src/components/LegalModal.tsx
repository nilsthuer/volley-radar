import { Shield, X } from 'lucide-react';

interface LegalModalProps {
  mode: 'impressum' | 'datenschutz' | null;
  onClose: () => void;
}

export function LegalModal({ mode, onClose }: LegalModalProps) {
  if (!mode) return null;

  return (
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center bg-slate-950/60 p-3 sm:p-6 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 flex items-center justify-between border-b border-slate-100 bg-white/95 px-6 py-4 backdrop-blur">
          <h2 className="font-display flex items-center gap-2 text-lg font-extrabold text-slate-900">
            <Shield className="h-5 w-5 text-orange-600" />
            {mode === 'impressum' ? 'Impressum' : 'Datenschutzerklärung'}
          </h2>
          <button
            onClick={onClose}
            aria-label="Schließen"
            className="rounded-full bg-slate-100 p-2 text-slate-600 hover:bg-slate-200 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 p-6 text-xs leading-relaxed text-slate-600">
          {mode === 'impressum' ? (
            <>
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-amber-900">
                <strong>Hinweis vor Veröffentlichung:</strong> Bitte trage in{' '}
                <code className="rounded bg-amber-100 px-1 py-0.5 font-semibold">
                  src/components/LegalModal.tsx
                </code>{' '}
                deinen echten Namen, deine ladungsfähige Anschrift und E-Mail ein.
              </div>
              <div>
                <h3 className="font-display text-sm font-bold text-slate-900">
                  Angaben gemäß § 5 DDG
                </h3>
                <p className="mt-1">
                  [Dein Vor- und Nachname]
                  <br />
                  [Deine Straße & Hausnummer]
                  <br />
                  [PLZ] Erfurt, Deutschland
                </p>
              </div>
              <div>
                <h3 className="font-display text-sm font-bold text-slate-900">
                  Kontakt
                </h3>
                <p className="mt-1">E-Mail: [deine-kontakt@email.de]</p>
              </div>
              <div>
                <h3 className="font-display text-sm font-bold text-slate-900">
                  Haftung für Inhalte & externe Links
                </h3>
                <p className="mt-1">
                  VolleyRadar bündelt öffentlich zugängliche Informationen zu Volleyballturnieren
                  und verlinkt auf die jeweiligen Veranstalter- und Verbandsseiten. Alle Angaben
                  erfolgen ohne Gewähr; maßgeblich sind stets die offiziellen Ausschreibungen der
                  jeweiligen Vereine bzw. Verbände.
                </p>
              </div>
              <div>
                <h3 className="font-display text-sm font-bold text-slate-900">
                  Affiliate-Hinweis (Werbung)
                </h3>
                <p className="mt-1">
                  Mit * oder „Werbung / Partnerlink“ gekennzeichnete Links sind Affiliate-Links
                  (z. B. Amazon-Partnerprogramm). Bei einem Kauf über einen solchen Link erhalten
                  wir ggf. eine kleine Provision – für dich entstehen keine Mehrkosten.
                </p>
              </div>
            </>
          ) : (
            <>
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-amber-900">
                <strong>Hinweis:</strong> Vor dem Start von Werbung (z. B. Google AdSense) bitte
                die Angaben zum Verantwortlichen ausfüllen und bei Bedarf einen DSGVO-Generator
                ergänzen.
              </div>
              <div>
                <h3 className="font-display text-sm font-bold text-slate-900">
                  1. Verantwortlicher
                </h3>
                <p className="mt-1">
                  Verantwortlich im Sinne der DSGVO ist der im Impressum genannte Betreiber.
                </p>
              </div>
              <div>
                <h3 className="font-display text-sm font-bold text-slate-900">
                  2. Hosting & Zugriffsdaten
                </h3>
                <p className="mt-1">
                  Beim Aufruf dieser Website werden durch den Hosting-Anbieter technisch notwendige
                  Server-Logdaten (z. B. IP-Adresse, Zeitpunkt, Browsertyp) verarbeitet, um den
                  sicheren Betrieb zu gewährleisten (Art. 6 Abs. 1 lit. f DSGVO).
                </p>
              </div>
              <div>
                <h3 className="font-display text-sm font-bold text-slate-900">
                  3. Kartenmaterial (OpenStreetMap)
                </h3>
                <p className="mt-1">
                  Zur Darstellung der Turnierorte binden wir Kartenkacheln von OpenStreetMap
                  (OpenStreetMap Foundation) ein. Dabei wird deine IP-Adresse an die Server von
                  OpenStreetMap übermittelt.
                </p>
              </div>
              <div>
                <h3 className="font-display text-sm font-bold text-slate-900">
                  4. Termin-Erinnerungen, Turnier-Alerts & Turnier-Meldungen
                </h3>
                <p className="mt-1">
                  Wenn du freiwillig deine E-Mail-Adresse für eine Termin-Erinnerung oder einen
                  regionalen Turnier-Alert einträgst, verwenden wir diese ausschließlich für die
                  angeforderte Benachrichtigung (Art. 6 Abs. 1 lit. a DSGVO). Du kannst deine
                  Einwilligung jederzeit per E-Mail widerrufen und die Löschung verlangen. Die
                  Speicherung erfolgt über Supabase (EU-Serverstandort empfohlen).
                </p>
              </div>
              <div>
                <h3 className="font-display text-sm font-bold text-slate-900">
                  5. Externe Partner- & Affiliate-Links
                </h3>
                <p className="mt-1">
                  Beim Klick auf als Werbung/Affiliate gekennzeichnete Links verlässt du unsere
                  Website. Es gelten die Datenschutzbestimmungen des jeweiligen Zielanbieters.
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
