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

export interface PackingChecklistItem {
  id: string;
  label: string;
  hint: string;
  priceHint?: string;
  affiliateUrl?: string;
}

export function getPackingChecklistForTournament(
  surface: Surface,
  licenseRequired: boolean,
  isMultiDay: boolean
): PackingChecklistItem[] {
  const items: PackingChecklistItem[] = [];

  if (licenseRequired) {
    items.push({
      id: 'license-pass',
      label: 'Spielerpass / Lizenz-Nachweis',
      hint: 'Für dieses Turnier erforderlich – digital oder ausgedruckt mitnehmen',
    });
  }

  if (surface === 'halle') {
    items.push(
      {
        id: 'mikasa-v200w',
        label: 'Spielball (Mikasa V200W)',
        hint: 'Offizieller Hallenball bei fast allen Vereinsturnieren',
        priceHint: 'ab ca. 65 €',
        affiliateUrl: amazonSearchUrl('Mikasa V200W Volleyball'),
      },
      {
        id: 'knieschoner',
        label: 'Volleyball-Knieschoner',
        hint: 'Guter Schutz für lange Turniertage & viele Sätze',
        priceHint: 'ab ca. 18 €',
        affiliateUrl: amazonSearchUrl('Asics Mizuno Volleyball Knieschoner'),
      },
      {
        id: 'hallenschuhe',
        label: 'Hallenschuhe (Non-Marking)',
        hint: 'Helle Sohle mit starkem Grip für schnelle Richtungswechsel',
        priceHint: 'ab ca. 79 €',
        affiliateUrl: amazonSearchUrl('Asics Gel Rocket Mizuno Volleyball Schuhe'),
      },
      {
        id: 'finger-tape',
        label: 'Finger- & Sporttape (Set)',
        hint: 'Schneller Schutz für Finger & Gelenke zwischen den Spielen',
        priceHint: 'ab ca. 10 €',
        affiliateUrl: amazonSearchUrl('Sporttape Volleyball Finger Tape'),
      },
      {
        id: 'trinkflasche',
        label: 'Sport-Trinkflasche (1 Liter)',
        hint: 'Auslauf­sicher für die Halle – spart Wege am Turniertag',
        priceHint: 'ab ca. 14 €',
        affiliateUrl: amazonSearchUrl('Sport Trinkflasche 1L auslaufsicher'),
      }
    );
  } else if (surface === 'beach-outdoor') {
    items.push(
      {
        id: 'mikasa-bv550c',
        label: 'Beachball (Mikasa BV550C)',
        hint: 'Offizieller Spielball der Beach-Touren & Freizeit-Cups',
        priceHint: 'ab ca. 62 €',
        affiliateUrl: amazonSearchUrl('Mikasa BV550C Beachvolleyball'),
      },
      {
        id: 'beach-socks',
        label: 'Neopren Beach-Socken',
        hint: 'Schützt vor heißem Sommersand oder kühlem Morgen-Sand',
        priceHint: 'ab ca. 19 €',
        affiliateUrl: amazonSearchUrl('Beachvolleyball Socken Neopren Vincere'),
      },
      {
        id: 'sonnenbrille',
        label: 'Sport-Sonnenbrille (UV400)',
        hint: 'Rutschfest beim Block & Aufschlag gegen die Sonne',
        priceHint: 'ab ca. 22 €',
        affiliateUrl: amazonSearchUrl('Sport Sonnenbrille polarisiert UV400 rutschfest'),
      },
      {
        id: 'sonnencreme',
        label: 'Wasserfeste Sport-Sonnencreme',
        hint: 'Zieht schnell ein, klebt nicht am Ball und brennt nicht',
        priceHint: 'ab ca. 9 €',
        affiliateUrl: amazonSearchUrl('Sonnencreme Sport wasserfest LSF 50'),
      },
      {
        id: 'trinkflasche-tuch',
        label: 'Mikrofaser-Handtuch & Trinkflasche',
        hint: 'Kompakt für die Beach-Tasche & schnell trocknend',
        priceHint: 'ab ca. 14 €',
        affiliateUrl: amazonSearchUrl('Mikrofaser Sporthandtuch schnelltrocknend'),
      }
    );
  } else if (surface === 'beach-indoor') {
    items.push(
      {
        id: 'mikasa-bv550c',
        label: 'Beachball (Mikasa BV550C)',
        hint: 'Offizieller Beachvolleyball für Indoor-Sand-Cups',
        priceHint: 'ab ca. 62 €',
        affiliateUrl: amazonSearchUrl('Mikasa BV550C Beachvolleyball'),
      },
      {
        id: 'beach-socks',
        label: 'Neopren Beach-Socken',
        hint: 'Ideal bei kühlerem Indoor-Sand im Herbst & Winter',
        priceHint: 'ab ca. 19 €',
        affiliateUrl: amazonSearchUrl('Beachvolleyball Socken Neopren Vincere'),
      },
      {
        id: 'finger-tape',
        label: 'Finger- & Sporttape',
        hint: 'Für stabilen Block & lange Winter-Beach-Serien',
        priceHint: 'ab ca. 10 €',
        affiliateUrl: amazonSearchUrl('Sporttape Volleyball Finger Tape'),
      },
      {
        id: 'trinkflasche',
        label: 'Sport-Trinkflasche (1 Liter)',
        hint: 'Sanddichtes Mundstück für die Spielpausen',
        priceHint: 'ab ca. 14 €',
        affiliateUrl: amazonSearchUrl('Sport Trinkflasche 1L auslaufsicher'),
      }
    );
  } else {
    // rasen
    items.push(
      {
        id: 'rasen-ball',
        label: 'Outdoor- / Rasen-Volleyball',
        hint: 'Wasserabweisend – ideal für Morgentau & Rasenplätze',
        priceHint: 'ab ca. 24 €',
        affiliateUrl: amazonSearchUrl('Mikasa Outdoor Volleyball wasserfest'),
      },
      {
        id: 'campingstuhl',
        label: 'Falt-Campingstuhl / Team-Decke',
        hint: 'Gold wert für entspannte Spielpausen am Spielfeldrand',
        priceHint: 'ab ca. 29 €',
        affiliateUrl: amazonSearchUrl('Campingstuhl klappbar leicht Tragetasche'),
      },
      {
        id: 'kuehltasche',
        label: 'Kühltasche & Sport-Trinkflasche',
        hint: 'Hält Getränke & Snacks den ganzen Turniertag kühl',
        priceHint: 'ab ca. 22 €',
        affiliateUrl: amazonSearchUrl('Kühltasche Sport faltbar isoliert'),
      },
      {
        id: 'finger-tape',
        label: 'Finger- & Sporttape (Set)',
        hint: 'Guter Halt auch bei feuchtem Ball auf Rasen',
        priceHint: 'ab ca. 10 €',
        affiliateUrl: amazonSearchUrl('Sporttape Volleyball Finger Tape'),
      },
      {
        id: 'sonnencreme',
        label: 'Wasserfeste Sport-Sonnencreme',
        hint: 'Pflicht bei langen Sommer-Rasenturnieren',
        priceHint: 'ab ca. 9 €',
        affiliateUrl: amazonSearchUrl('Sonnencreme Sport wasserfest LSF 50'),
      }
    );
  }

  if (isMultiDay) {
    items.push({
      id: 'powerbank',
      label: 'Wechseltrikots & Powerbank',
      hint: 'Für 2-Tages-Turniere: Spielplan & Ergebnisse immer griffbereit',
      priceHint: 'ab ca. 19 €',
      affiliateUrl: amazonSearchUrl('Anker Powerbank 10000mAh kompakt'),
    });
  }

  return items;
}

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
    text: 'Erreiche aktive Freizeit- & Vereinsteams aus ganz Deutschland direkt bei der Turnierplanung. Monatliche Partnerschaften oder Top-Turnier-Highlight ab 19 €.',
    ctaLabel: 'Sponsoring anfragen',
    ctaUrl: 'mailto:peukert.nils@gmx.de?subject=Partner-%20%26%20Werbeanfrage%20VolleyRadar',
  },
];
