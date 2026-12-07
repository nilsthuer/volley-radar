import { ExternalLink, Megaphone, ShoppingBag } from 'lucide-react';
import {
  AFFILIATE_PRODUCTS,
  PARTNER_SPONSOR_SLOTS,
} from '../config/monetization';

interface InFeedAffiliateCardProps {
  variant?: 'gear' | 'sponsor';
}

export function InFeedAffiliateCard({
  variant = 'gear',
}: InFeedAffiliateCardProps) {
  const slot =
    variant === 'gear' ? PARTNER_SPONSOR_SLOTS[0] : PARTNER_SPONSOR_SLOTS[1];
  const isGear = variant === 'gear';

  return (
    <aside className="rounded-2xl border border-dashed border-slate-300 bg-gradient-to-br from-white via-orange-50/40 to-teal-50/40 p-4 sm:p-5">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-600">
          {isGear ? (
            <ShoppingBag className="h-3.5 w-3.5 text-teal-600" />
          ) : (
            <Megaphone className="h-3.5 w-3.5 text-orange-600" />
          )}
          {slot.tag}
        </span>
        <span className="rounded-full bg-slate-200/80 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
          Werbung
        </span>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h4 className="font-display text-sm sm:text-base font-bold text-slate-900">
            {slot.headline}
          </h4>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            {slot.text}
          </p>
        </div>

        <a
          href={slot.ctaUrl}
          target="_blank"
          rel="noopener noreferrer sponsored"
          className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold shadow-2xs transition-colors ${
            isGear
              ? 'bg-teal-700 text-white hover:bg-teal-800'
              : 'bg-slate-900 text-white hover:bg-orange-600'
          }`}
        >
          {slot.ctaLabel}
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </aside>
  );
}

export function EquipmentShowcaseSection() {
  return (
    <section className="mt-10 rounded-3xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-xs">
      <div className="mb-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-teal-700">
            <ShoppingBag className="h-3.5 w-3.5" />
            Turnier-Packliste · Empfohlene Ausrüstung
          </span>
          <h2 className="font-display mt-0.5 text-lg font-extrabold text-slate-900">
            Gut ausgerüstet für Halle, Beach & Rasen
          </h2>
        </div>
        <span className="text-[11px] text-slate-500">
          * Partner-Links (Werbung): Bei einem Kauf unterstützt du VolleyRadar ohne Mehrkosten.
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {AFFILIATE_PRODUCTS.map((product) => (
          <a
            key={product.id}
            href={product.url}
            target="_blank"
            rel="noopener noreferrer sponsored"
            className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4 transition-all hover:border-teal-400 hover:bg-white hover:shadow-sm"
          >
            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <span className="rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-bold text-teal-800 ring-1 ring-teal-600/15">
                  {product.badge}
                </span>
                <span className="text-[11px] font-semibold text-slate-500">
                  {product.priceHint}
                </span>
              </div>
              <h3 className="font-display text-sm font-bold text-slate-900 group-hover:text-teal-700">
                {product.title}
              </h3>
              <p className="mt-1 text-xs text-slate-600">{product.subtitle}</p>
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-slate-200/60 pt-2.5 text-[11px] font-semibold text-teal-700">
              <span>{product.partnerName} *</span>
              <span className="inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                Ansehen
                <ExternalLink className="h-3 w-3" />
              </span>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
