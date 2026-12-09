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
              <div>
                <h3 className="font-display text-sm font-bold text-slate-900">
                  Angaben gemäß § 5 DDG
                </h3>
                <p className="mt-1">
                  Nils Peukert
                  <br />
                  August-Deinhardt-Weg 3
                  <br />
                  99098 Erfurt
                  <br />
                  Deutschland
                </p>
              </div>
              <div>
                <h3 className="font-display text-sm font-bold text-slate-900">
                  Kontakt
                </h3>
                <p className="mt-1">
                  E-Mail:{' '}
                  <a
                    href="mailto:peukert.nils@gmx.de"
                    className="font-semibold text-orange-600 hover:underline"
                  >
                    peukert.nils@gmx.de
                  </a>
                </p>
              </div>
              <div>
                <h3 className="font-display text-sm font-bold text-slate-900">
                  Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV
                </h3>
                <p className="mt-1">
                  Nils Peukert, August-Deinhardt-Weg 3, 99098 Erfurt
                </p>
              </div>
              <div>
                <h3 className="font-display text-sm font-bold text-slate-900">
                  Haftung für Inhalte & externe Links
                </h3>
                <p className="mt-1">
                  VolleyRadar bündelt öffentlich zugängliche Informationen zu Volleyballturnieren
                  und verlinkt auf die jeweiligen Veranstalter- und Verbandsseiten. Alle Angaben
                  erfolgen ohne Gewähr; maßgeblich sind stets die offiziellen Ausschreibungen der
                  jeweiligen Vereine bzw. Verbände. Für die Inhalte verlinkter externer Seiten sind
                  ausschließlich deren Betreiber verantwortlich.
                </p>
              </div>
              <div>
                <h3 className="font-display text-sm font-bold text-slate-900">
                  Hinweis zu Werbung & Affiliate-Links
                </h3>
                <p className="mt-1">
                  Mit * oder „Werbung / Partnerlink“ gekennzeichnete Links sind Affiliate-Links
                  (z. B. Amazon-Partnerprogramm). Bei einem Kauf über einen solchen Link erhalten
                  wir ggf. eine kleine Provision – für dich entstehen dadurch keine Mehrkosten.
                </p>
              </div>
            </>
          ) : (
            <>
              <div>
                <h3 className="font-display text-sm font-bold text-slate-900">
                  1. Verantwortlicher
                </h3>
                <p className="mt-1">
                  Nils Peukert
                  <br />
                  August-Deinhardt-Weg 3, 99098 Erfurt
                  <br />
                  E-Mail:{' '}
                  <a
                    href="mailto:peukert.nils@gmx.de"
                    className="font-semibold text-orange-600 hover:underline"
                  >
                    peukert.nils@gmx.de
                  </a>
                </p>
              </div>
              <div>
                <h3 className="font-display text-sm font-bold text-slate-900">
                  2. Hosting, Server-Logdaten & anonyme Reichweitenmessung (Vercel)
                </h3>
                <p className="mt-1">
                  Diese Website wird über Vercel Inc. gehostet. Beim Aufruf der Seiten werden
                  technisch notwendige Zugriffsdaten (z. B. IP-Adresse, Zeitpunkt des Abrufs,
                  Browsertyp) in Server-Logfiles verarbeitet, um einen sicheren und stabilen
                  Betrieb zu gewährleisten (Art. 6 Abs. 1 lit. f DSGVO). Zudem nutzen wir Vercel
                  Web Analytics zur rein anonymisierten, cookie-freien Messung von Seitenaufrufen
                  und Herkunftsquellen (ohne Tracking über andere Websites hinweg).
                </p>
              </div>
              <div>
                <h3 className="font-display text-sm font-bold text-slate-900">
                  3. Kartenmaterial (OpenStreetMap)
                </h3>
                <p className="mt-1">
                  Zur Darstellung der Turnierstandorte binden wir Kartenkacheln von OpenStreetMap
                  (OpenStreetMap Foundation) ein. Dabei wird deine IP-Adresse aus technischen
                  Gründen an die Server von OpenStreetMap übermittelt (Art. 6 Abs. 1 lit. f DSGVO).
                </p>
              </div>
              <div>
                <h3 className="font-display text-sm font-bold text-slate-900">
                  4. Termin-Erinnerungen, Turnier-Alerts & Turnier-Meldungen (Supabase)
                </h3>
                <p className="mt-1">
                  Wenn du freiwillig deine E-Mail-Adresse für eine Termin-Erinnerung oder einen
                  regionalen Turnier-Alert einträgst oder ein Turnier meldest, verarbeiten wir
                  diese Angaben ausschließlich zum jeweiligen Zweck (Art. 6 Abs. 1 lit. a bzw.
                  lit. b DSGVO). Die Speicherung erfolgt in einer Datenbank bei Supabase
                  (Serverstandort EU / Frankfurt). Du kannst deine Einwilligung jederzeit formlos
                  per E-Mail an peukert.nils@gmx.de widerrufen und die Löschung verlangen.
                </p>
              </div>
              <div>
                <h3 className="font-display text-sm font-bold text-slate-900">
                  5. Externe Partner- & Affiliate-Links
                </h3>
                <p className="mt-1">
                  Beim Klick auf als Werbung/Affiliate gekennzeichnete Links verlässt du unsere
                  Website. Erst auf der Zielseite (z. B. Amazon, Booking.com) gelten die
                  Datenschutzbestimmungen und Cookie-Hinweise des jeweiligen Anbieters.
                </p>
              </div>
              <div>
                <h3 className="font-display text-sm font-bold text-slate-900">
                  6. Deine Rechte nach DSGVO
                </h3>
                <p className="mt-1">
                  Du hast jederzeit das Recht auf Auskunft über deine gespeicherten Daten,
                  Berichtigung, Löschung, Einschränkung der Verarbeitung sowie das Recht auf
                  Beschwerde bei einer Datenschutz-Aufsichtsbehörde. Kontaktiere uns dazu einfach
                  per E-Mail an peukert.nils@gmx.de.
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
