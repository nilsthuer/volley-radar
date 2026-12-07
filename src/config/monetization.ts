import type { Surface } from '../types/tournament';

const AMAZON_TAG =
  (import.meta.env.VITE_AMAZON_PARTNER_TAG as string | undefined) || 'volleyradar-21';

export interface AffiliateProduct {
  id: string;
  title: string;
  subtitle: string;
  priceHint: string;
  badge: string;
  partnerName: string;
  url: string;
  surfaces: Surface[];
}

function amazonSearchUrl(query: string): string {
  return `https://www.amazon.de/s?k=${encodeURIComponent(query)}&tag=${encodeURIComponent(AMAZON_TAG)}`;
}

export function getHotelAffiliateUrl(city: string): string {
  return `https://www.booking.com/searchresults.de.html?ss=${encodeURIComponent(city)}`;
}

export const AFFILIATE_PRODUCTS: AffiliateProduct[] = [
  {
    id: 'mikasa-v200w',
    title: 'Mikasa V200W Spielball',
    subtitle: 'Offizieller DVV-/FIVB-Hallenball bei fast allen Turnieren',
    priceHint: 'ab ca. 65 €',
    badge: 'Turnier-Standard',
    partnerName: 'Amazon Partner',
    url: amazonSearchUrl('Mikasa V200W Volleyball'),
    surfaces: ['halle'],
  },
  {
    id: 'knieschoner-asics',
    title: 'Volleyball Knieschoner (Gel/Pad)',
    subtitle: 'Schutz für lange Turniertage & 24h-Marathons',
    priceHint: 'ab ca. 18 €',
    badge: 'Bestseller',
    partnerName: 'Amazon Partner',
    url: amazonSearchUrl('Asics Mizuno Volleyball Knieschoner'),
    surfaces: ['halle'],
  },
  {
    id: 'mikasa-bv550c',
    title: 'Mikasa BV550C Beach Pro',
    subtitle: 'Offizieller Spielball der Beach-Touren & C-/B-Cups',
    priceHint: 'ab ca. 62 €',
    badge: 'Offizieller Beachball',
    partnerName: 'Amazon Partner',
    url: amazonSearchUrl('Mikasa BV550C Beachvolleyball'),
    surfaces: ['beach-outdoor', 'beach-indoor'],
  },
  {
    id: 'beach-socks',
    title: 'Neopren Beach-Socken (Sand)',
    subtitle: 'Gegen heißen Sommersand & kalte Winter-Beach-Cups',
    priceHint: 'ab ca. 19 €',
    badge: 'Sand-Tipp',
    partnerName: 'Amazon Partner',
    url: amazonSearchUrl('Beachvolleyball Socken Neopren Vincere'),
    surfaces: ['beach-outdoor', 'beach-indoor'],
  },
  {
    id: 'rasen-ball-netz',
    title: 'Outdoor-Volleyball & Sport-Tape',
    subtitle: 'Wasserabweisender Spielball + Finger-Tape für Rasenturniere',
    priceHint: 'ab ca. 24 €',
    badge: 'Freiluft-Set',
    partnerName: 'Amazon Partner',
    url: amazonSearchUrl('Mikasa Outdoor Volleyball Finger Tape'),
    surfaces: ['rasen'],
  },
  {
    id: 'hallenschuhe-mizuno',
    title: 'Hallenschuhe (Asics / Mizuno)',
    subtitle: 'Non-marking Grip-Sohle für schnelle Richtungswechsel',
    priceHint: 'ab ca. 79 €',
    badge: 'Team-Favorit',
    partnerName: 'Amazon Partner',
    url: amazonSearchUrl('Asics Gel Rocket Mizuno Volleyball Schuhe'),
    surfaces: ['halle'],
  },
];

export function getProductsForSurface(surface: Surface): AffiliateProduct[] {
  const matching = AFFILIATE_PRODUCTS.filter((p) => p.surfaces.includes(surface));
  return matching.length > 0 ? matching.slice(0, 3) : AFFILIATE_PRODUCTS.slice(0, 2);
}

export const PARTNER_SPONSOR_SLOTS = [
  {
    id: 'in-feed-gear',
    tag: 'Anzeige · Ausrüstungs-Tipp',
    headline: 'Perfekt vorbereitet fürs nächste Turnier-Wochenende',
    text: 'Vom offiziellen Mikasa-Spielball über Knieschoner bis zu Beach-Socken – unsere kompakte Turnier-Packliste mit direkten Partner-Links.',
    ctaLabel: 'Turnier-Equipment entdecken',
    ctaUrl: amazonSearchUrl('Volleyball Ausrüstung Mikasa Knieschoner'),
  },
  {
    id: 'sponsor-slot',
    tag: 'Werbeplatz · Partner werden',
    headline: 'Beach-Camp, Trikot-Shop oder Volleyball-Event bewerben?',
    text: 'Erreiche aktive Freizeit- & Vereinsteams aus Thüringen und Sachsen direkt bei der Turnierplanung. Monatliche Partnerschaften oder Top-Turnier-Highlight ab 19 €.',
    ctaLabel: 'Sponsoring anfragen',
    ctaUrl: 'mailto:partner@volleyradar.de?subject=Partner-%20%26%20Werbeanfrage%20VolleyRadar',
  },
];
