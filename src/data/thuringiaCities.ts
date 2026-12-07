export interface CityLocation {
  name: string;
  zip: string;
  lat: number;
  lng: number;
  state: 'Thüringen' | 'Sachsen';
}

export const THURINGIA_CITIES: CityLocation[] = [
  // Thüringen
  { name: 'Erfurt', zip: '99084', lat: 50.9848, lng: 11.0299, state: 'Thüringen' },
  { name: 'Jena', zip: '07743', lat: 50.9271, lng: 11.5892, state: 'Thüringen' },
  { name: 'Weimar', zip: '99423', lat: 50.9795, lng: 11.3235, state: 'Thüringen' },
  { name: 'Gera', zip: '07545', lat: 50.8803, lng: 12.0819, state: 'Thüringen' },
  { name: 'Gotha', zip: '99867', lat: 50.9482, lng: 10.7019, state: 'Thüringen' },
  { name: 'Ilmenau', zip: '98693', lat: 50.6869, lng: 10.9278, state: 'Thüringen' },
  { name: 'Suhl', zip: '98527', lat: 50.6107, lng: 10.6939, state: 'Thüringen' },
  { name: 'Schmalkalden', zip: '98574', lat: 50.7218, lng: 10.4517, state: 'Thüringen' },
  { name: 'Arnstadt', zip: '99310', lat: 50.8342, lng: 10.9467, state: 'Thüringen' },
  { name: 'Geraberg', zip: '99331', lat: 50.7186, lng: 10.8442, state: 'Thüringen' },
  { name: 'Neudietendorf', zip: '99192', lat: 50.9136, lng: 10.9167, state: 'Thüringen' },
  { name: 'Kölleda', zip: '99625', lat: 51.1764, lng: 11.2361, state: 'Thüringen' },
  { name: 'Sömmerda', zip: '99610', lat: 51.1619, lng: 11.1167, state: 'Thüringen' },
  { name: 'Apolda', zip: '99510', lat: 51.0247, lng: 11.5141, state: 'Thüringen' },
  { name: 'Blankenhain', zip: '99444', lat: 50.8586, lng: 11.3458, state: 'Thüringen' },
  { name: 'Bad Liebenstein', zip: '36448', lat: 50.8128, lng: 10.3514, state: 'Thüringen' },
  { name: 'Bad Salzungen', zip: '36433', lat: 50.8122, lng: 10.2333, state: 'Thüringen' },
  { name: 'Eisenach', zip: '99817', lat: 50.9803, lng: 10.3158, state: 'Thüringen' },
  { name: 'Nordhausen', zip: '99734', lat: 51.5037, lng: 10.7912, state: 'Thüringen' },
  { name: 'Leinefelde', zip: '37327', lat: 51.3853, lng: 10.3347, state: 'Thüringen' },
  { name: 'Mühlhausen', zip: '99974', lat: 51.2094, lng: 10.4522, state: 'Thüringen' },
  { name: 'Altenburg', zip: '04600', lat: 50.9873, lng: 12.4331, state: 'Thüringen' },
  { name: 'Pößneck', zip: '07381', lat: 50.6956, lng: 11.5958, state: 'Thüringen' },
  { name: 'Saalfeld/Saale', zip: '07318', lat: 50.6486, lng: 11.3622, state: 'Thüringen' },
  { name: 'Rudolstadt', zip: '07407', lat: 50.7178, lng: 11.3397, state: 'Thüringen' },
  { name: 'Hildburghausen', zip: '98646', lat: 50.4272, lng: 10.7289, state: 'Thüringen' },
  { name: 'Meiningen', zip: '98617', lat: 50.5681, lng: 10.4153, state: 'Thüringen' },
  { name: 'Sonneberg', zip: '96515', lat: 50.3607, lng: 11.1744, state: 'Thüringen' },
  // Sachsen
  { name: 'Leipzig', zip: '04109', lat: 51.3397, lng: 12.3731, state: 'Sachsen' },
  { name: 'Dresden', zip: '01067', lat: 51.0504, lng: 13.7373, state: 'Sachsen' },
  { name: 'Chemnitz', zip: '09111', lat: 50.8278, lng: 12.9214, state: 'Sachsen' },
  { name: 'Zwickau', zip: '08056', lat: 50.7189, lng: 12.4964, state: 'Sachsen' },
  { name: 'Lichtenstein/Sa.', zip: '09350', lat: 50.7556, lng: 12.6331, state: 'Sachsen' },
  { name: 'Plauen', zip: '08523', lat: 50.4951, lng: 12.1383, state: 'Sachsen' },
  { name: 'Freiberg', zip: '09599', lat: 50.9178, lng: 13.3428, state: 'Sachsen' },
  { name: 'Görlitz', zip: '02826', lat: 51.1506, lng: 14.9687, state: 'Sachsen' },
  { name: 'Bautzen', zip: '02625', lat: 51.1813, lng: 14.4241, state: 'Sachsen' },
  { name: 'Meißen', zip: '01662', lat: 51.1636, lng: 13.4775, state: 'Sachsen' },
  { name: 'Borna', zip: '04552', lat: 51.1239, lng: 12.4978, state: 'Sachsen' },
  { name: 'Markkleeberg', zip: '04416', lat: 51.2775, lng: 12.3714, state: 'Sachsen' },
  { name: 'Coswig', zip: '01640', lat: 51.1322, lng: 13.5819, state: 'Sachsen' },
  { name: 'Radebeul', zip: '01445', lat: 51.1047, lng: 13.6611, state: 'Sachsen' },
  { name: 'Sebnitz', zip: '01855', lat: 50.9719, lng: 14.2739, state: 'Sachsen' },
  { name: 'Zittau', zip: '02763', lat: 50.8975, lng: 14.8072, state: 'Sachsen' },
  { name: 'Annaberg-Buchholz', zip: '09456', lat: 50.5792, lng: 13.0022, state: 'Sachsen' },
  { name: 'Aue-Bad Schlema', zip: '08280', lat: 50.5861, lng: 12.7019, state: 'Sachsen' },
  { name: 'Limbach-Oberfrohna', zip: '09212', lat: 50.8586, lng: 12.7625, state: 'Sachsen' },
];

export const GERMAN_STATES = [
  { id: 'all' as const, name: 'Thüringen & Sachsen', active: true, countLabel: 'Aktiv' },
  { id: 'Thüringen' as const, name: 'Thüringen', active: true, countLabel: 'Aktiv' },
  { id: 'Sachsen' as const, name: 'Sachsen', active: true, countLabel: 'Neu' },
  { id: 'Bayern' as const, name: 'Bayern (BVV)', active: false, countLabel: 'Bald' },
  { id: 'NRW' as const, name: 'NRW (WVV)', active: false, countLabel: 'Bald' },
  { id: 'Sachsen-Anhalt' as const, name: 'Sachsen-Anhalt', active: false, countLabel: 'Bald' },
];

export function findCityByNameOrZip(input: string): CityLocation | undefined {
  const normalized = input.trim().toLowerCase();
  if (!normalized) return undefined;

  const exact = THURINGIA_CITIES.find(
    (c) =>
      c.name.toLowerCase() === normalized ||
      c.zip === normalized ||
      c.name.toLowerCase().startsWith(normalized)
  );
  if (exact) return exact;

  if (/^\d{2,5}$/.test(normalized)) {
    const prefix = normalized.slice(0, 3);
    const byZip = THURINGIA_CITIES.find((c) => c.zip.startsWith(prefix));
    if (byZip) return byZip;
    const prefix2 = normalized.slice(0, 2);
    return THURINGIA_CITIES.find((c) => c.zip.startsWith(prefix2));
  }

  return undefined;
}

/** Calculates air-line distance in kilometers using the Haversine formula. */
export function calculateDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}
