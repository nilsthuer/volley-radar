import type { GermanState } from '../types/tournament';

export interface CityLocation {
  name: string;
  zip: string;
  lat: number;
  lng: number;
  state: GermanState;
}

export interface StateConfig {
  id: 'all' | GermanState;
  name: string;
  shortName: string;
  center: [number, number];
  zoom: number;
}

export const GERMAN_STATES: StateConfig[] = [
  { id: 'all', name: 'Ganz Deutschland', shortName: 'Alle', center: [51.16, 10.45], zoom: 6 },
  { id: 'Baden-Württemberg', name: 'Baden-Württemberg', shortName: 'BW', center: [48.66, 9.05], zoom: 8 },
  { id: 'Bayern', name: 'Bayern', shortName: 'BY', center: [48.88, 11.45], zoom: 7 },
  { id: 'Berlin', name: 'Berlin', shortName: 'BE', center: [52.52, 13.40], zoom: 11 },
  { id: 'Brandenburg', name: 'Brandenburg', shortName: 'BB', center: [52.35, 13.45], zoom: 8 },
  { id: 'Bremen', name: 'Bremen', shortName: 'HB', center: [53.08, 8.80], zoom: 10 },
  { id: 'Hamburg', name: 'Hamburg', shortName: 'HH', center: [53.55, 10.00], zoom: 11 },
  { id: 'Hessen', name: 'Hessen', shortName: 'HE', center: [50.65, 9.00], zoom: 8 },
  { id: 'Mecklenburg-Vorpommern', name: 'Mecklenburg-Vorpommern', shortName: 'MV', center: [53.85, 12.65], zoom: 8 },
  { id: 'Niedersachsen', name: 'Niedersachsen', shortName: 'NI', center: [52.75, 9.50], zoom: 7 },
  { id: 'Nordrhein-Westfalen', name: 'Nordrhein-Westfalen', shortName: 'NRW', center: [51.45, 7.45], zoom: 8 },
  { id: 'Rheinland-Pfalz', name: 'Rheinland-Pfalz', shortName: 'RP', center: [49.95, 7.45], zoom: 8 },
  { id: 'Saarland', name: 'Saarland', shortName: 'SL', center: [49.38, 6.95], zoom: 10 },
  { id: 'Sachsen', name: 'Sachsen', shortName: 'SN', center: [51.02, 13.35], zoom: 8 },
  { id: 'Sachsen-Anhalt', name: 'Sachsen-Anhalt', shortName: 'ST', center: [51.95, 11.65], zoom: 8 },
  { id: 'Schleswig-Holstein', name: 'Schleswig-Holstein', shortName: 'SH', center: [54.22, 9.85], zoom: 8 },
  { id: 'Thüringen', name: 'Thüringen', shortName: 'TH', center: [50.90, 11.15], zoom: 8 },
];

export const ALL_STATE_NAMES: GermanState[] = GERMAN_STATES.filter(
  (s): s is StateConfig & { id: GermanState } => s.id !== 'all'
).map((s) => s.id);

export const GERMANY_CITIES: CityLocation[] = [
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

  // Sachsen-Anhalt
  { name: 'Magdeburg', zip: '39104', lat: 52.1205, lng: 11.6276, state: 'Sachsen-Anhalt' },
  { name: 'Halle (Saale)', zip: '06108', lat: 51.4828, lng: 11.9700, state: 'Sachsen-Anhalt' },
  { name: 'Dessau-Roßlau', zip: '06844', lat: 51.8364, lng: 12.2464, state: 'Sachsen-Anhalt' },
  { name: 'Wernigerode', zip: '38855', lat: 51.8347, lng: 10.7853, state: 'Sachsen-Anhalt' },
  { name: 'Lutherstadt Wittenberg', zip: '06886', lat: 51.8661, lng: 12.6468, state: 'Sachsen-Anhalt' },
  { name: 'Stendal', zip: '39576', lat: 52.6051, lng: 11.8593, state: 'Sachsen-Anhalt' },
  { name: 'Hüttenrode / Blankenburg (Harz)', zip: '38889', lat: 51.7664, lng: 10.9036, state: 'Sachsen-Anhalt' },

  // Berlin
  { name: 'Berlin', zip: '10115', lat: 52.5200, lng: 13.4050, state: 'Berlin' },

  // Brandenburg
  { name: 'Potsdam', zip: '14467', lat: 52.3906, lng: 13.0645, state: 'Brandenburg' },
  { name: 'Cottbus', zip: '03046', lat: 51.7563, lng: 14.3329, state: 'Brandenburg' },
  { name: 'Königs Wusterhausen', zip: '15711', lat: 52.2994, lng: 13.6286, state: 'Brandenburg' },
  { name: 'Oranienburg', zip: '16515', lat: 52.7544, lng: 13.2369, state: 'Brandenburg' },
  { name: 'Frankfurt (Oder)', zip: '15230', lat: 52.3471, lng: 14.5506, state: 'Brandenburg' },
  { name: 'Brandenburg an der Havel', zip: '14770', lat: 52.4125, lng: 12.5316, state: 'Brandenburg' },

  // Hamburg
  { name: 'Hamburg', zip: '20095', lat: 53.5511, lng: 9.9937, state: 'Hamburg' },

  // Bremen
  { name: 'Bremen', zip: '28195', lat: 53.0793, lng: 8.8017, state: 'Bremen' },
  { name: 'Bremerhaven', zip: '27568', lat: 53.5396, lng: 8.5809, state: 'Bremen' },

  // Niedersachsen
  { name: 'Hannover', zip: '30159', lat: 52.3759, lng: 9.7320, state: 'Niedersachsen' },
  { name: 'Braunschweig', zip: '38100', lat: 52.2689, lng: 10.5268, state: 'Niedersachsen' },
  { name: 'Oldenburg', zip: '26122', lat: 53.1435, lng: 8.2146, state: 'Niedersachsen' },
  { name: 'Osnabrück', zip: '49074', lat: 52.2799, lng: 8.0472, state: 'Niedersachsen' },
  { name: 'Göttingen', zip: '37073', lat: 51.5413, lng: 9.9158, state: 'Niedersachsen' },
  { name: 'Lüneburg', zip: '21335', lat: 53.2464, lng: 10.4115, state: 'Niedersachsen' },
  { name: 'Cuxhaven', zip: '27472', lat: 53.8617, lng: 8.6942, state: 'Niedersachsen' },
  { name: 'Norderney', zip: '26548', lat: 53.7082, lng: 7.1476, state: 'Niedersachsen' },
  { name: 'Borkum', zip: '26757', lat: 53.5882, lng: 6.6665, state: 'Niedersachsen' },
  { name: 'Langeoog', zip: '26465', lat: 53.7483, lng: 7.4792, state: 'Niedersachsen' },
  { name: 'Vechelde', zip: '38159', lat: 52.2614, lng: 10.3703, state: 'Niedersachsen' },
  { name: 'Schüttorf', zip: '48465', lat: 52.3211, lng: 7.2244, state: 'Niedersachsen' },
  { name: 'Rotenburg (Wümme)', zip: '27356', lat: 53.1114, lng: 9.4036, state: 'Niedersachsen' },

  // Schleswig-Holstein
  { name: 'Kiel', zip: '24103', lat: 54.3233, lng: 10.1228, state: 'Schleswig-Holstein' },
  { name: 'Lübeck', zip: '23552', lat: 53.8655, lng: 10.6866, state: 'Schleswig-Holstein' },
  { name: 'Flensburg', zip: '24937', lat: 54.7937, lng: 9.4470, state: 'Schleswig-Holstein' },
  { name: 'Eckernförde', zip: '24340', lat: 54.4740, lng: 9.8377, state: 'Schleswig-Holstein' },
  { name: 'Fehmarn', zip: '23769', lat: 54.4375, lng: 11.1966, state: 'Schleswig-Holstein' },
  { name: 'Laboe', zip: '24235', lat: 54.4071, lng: 10.2286, state: 'Schleswig-Holstein' },
  { name: 'St. Peter-Ording', zip: '25826', lat: 54.3046, lng: 8.6512, state: 'Schleswig-Holstein' },
  { name: 'Timmendorfer Strand', zip: '23669', lat: 53.9949, lng: 10.7825, state: 'Schleswig-Holstein' },

  // Mecklenburg-Vorpommern
  { name: 'Rostock / Warnemünde', zip: '18119', lat: 54.1782, lng: 12.0865, state: 'Mecklenburg-Vorpommern' },
  { name: 'Schwerin', zip: '19053', lat: 53.6355, lng: 11.4012, state: 'Mecklenburg-Vorpommern' },
  { name: 'Greifswald', zip: '17489', lat: 54.0865, lng: 13.3923, state: 'Mecklenburg-Vorpommern' },
  { name: 'Usedom / Karlshagen', zip: '17449', lat: 54.1132, lng: 13.8286, state: 'Mecklenburg-Vorpommern' },
  { name: 'Stralsund', zip: '18439', lat: 54.3091, lng: 13.0818, state: 'Mecklenburg-Vorpommern' },

  // Nordrhein-Westfalen
  { name: 'Köln', zip: '50667', lat: 50.9375, lng: 6.9603, state: 'Nordrhein-Westfalen' },
  { name: 'Hürth', zip: '50354', lat: 50.8778, lng: 6.8764, state: 'Nordrhein-Westfalen' },
  { name: 'Düsseldorf', zip: '40213', lat: 51.2277, lng: 6.7735, state: 'Nordrhein-Westfalen' },
  { name: 'Dortmund', zip: '44135', lat: 51.5136, lng: 7.4653, state: 'Nordrhein-Westfalen' },
  { name: 'Essen', zip: '45127', lat: 51.4556, lng: 7.0116, state: 'Nordrhein-Westfalen' },
  { name: 'Bonn', zip: '53111', lat: 50.7374, lng: 7.0982, state: 'Nordrhein-Westfalen' },
  { name: 'Münster', zip: '48143', lat: 51.9607, lng: 7.6261, state: 'Nordrhein-Westfalen' },
  { name: 'Bielefeld', zip: '33602', lat: 52.0302, lng: 8.5325, state: 'Nordrhein-Westfalen' },
  { name: 'Aachen', zip: '52062', lat: 50.7753, lng: 6.0839, state: 'Nordrhein-Westfalen' },
  { name: 'Bochum', zip: '44787', lat: 51.4818, lng: 7.2162, state: 'Nordrhein-Westfalen' },
  { name: 'Witten', zip: '58452', lat: 51.4436, lng: 7.3532, state: 'Nordrhein-Westfalen' },
  { name: 'Paderborn', zip: '33098', lat: 51.7189, lng: 8.7575, state: 'Nordrhein-Westfalen' },
  { name: 'Borken', zip: '46325', lat: 51.8437, lng: 6.8586, state: 'Nordrhein-Westfalen' },
  { name: 'Burbach', zip: '57299', lat: 50.7444, lng: 8.0869, state: 'Nordrhein-Westfalen' },
  { name: 'Halle (Westf.)', zip: '33790', lat: 52.0608, lng: 8.3602, state: 'Nordrhein-Westfalen' },
  { name: 'Moers', zip: '47441', lat: 51.4516, lng: 6.6408, state: 'Nordrhein-Westfalen' },
  { name: 'Detmold', zip: '32756', lat: 51.9385, lng: 8.8732, state: 'Nordrhein-Westfalen' },
  { name: 'Minden', zip: '32423', lat: 52.2881, lng: 8.9168, state: 'Nordrhein-Westfalen' },
  { name: 'Düren', zip: '52349', lat: 50.8021, lng: 6.4825, state: 'Nordrhein-Westfalen' },
  { name: 'Wuppertal', zip: '42103', lat: 51.2562, lng: 7.1508, state: 'Nordrhein-Westfalen' },
  { name: 'Siegen', zip: '57072', lat: 50.8748, lng: 8.0243, state: 'Nordrhein-Westfalen' },
  { name: 'Krefeld', zip: '47798', lat: 51.3388, lng: 6.5853, state: 'Nordrhein-Westfalen' },
  { name: 'Oberhausen', zip: '46045', lat: 51.4963, lng: 6.8638, state: 'Nordrhein-Westfalen' },
  { name: 'Hagen', zip: '58095', lat: 51.3671, lng: 7.4633, state: 'Nordrhein-Westfalen' },

  // Hessen
  { name: 'Frankfurt am Main', zip: '60311', lat: 50.1109, lng: 8.6821, state: 'Hessen' },
  { name: 'Wiesbaden', zip: '65183', lat: 50.0782, lng: 8.2398, state: 'Hessen' },
  { name: 'Darmstadt', zip: '64283', lat: 49.8728, lng: 8.6512, state: 'Hessen' },
  { name: 'Bensheim', zip: '64625', lat: 49.6809, lng: 8.6186, state: 'Hessen' },
  { name: 'Kassel', zip: '34117', lat: 51.3127, lng: 9.4797, state: 'Hessen' },
  { name: 'Gießen', zip: '35390', lat: 50.5841, lng: 8.6784, state: 'Hessen' },
  { name: 'Marburg', zip: '35037', lat: 50.8022, lng: 8.7668, state: 'Hessen' },
  { name: 'Fulda', zip: '36037', lat: 50.5558, lng: 9.6808, state: 'Hessen' },
  { name: 'Liederbach am Taunus', zip: '65835', lat: 50.1228, lng: 8.4878, state: 'Hessen' },
  { name: 'Frankenberg (Eder)', zip: '35066', lat: 51.0581, lng: 8.7950, state: 'Hessen' },
  { name: 'Neukirchen (Knüll)', zip: '34626', lat: 50.8694, lng: 9.3408, state: 'Hessen' },

  // Rheinland-Pfalz
  { name: 'Mainz', zip: '55116', lat: 49.9929, lng: 8.2473, state: 'Rheinland-Pfalz' },
  { name: 'Koblenz', zip: '56068', lat: 50.3569, lng: 7.5890, state: 'Rheinland-Pfalz' },
  { name: 'Trier', zip: '54290', lat: 49.7499, lng: 6.6371, state: 'Rheinland-Pfalz' },
  { name: 'Konz', zip: '54329', lat: 49.6989, lng: 6.5789, state: 'Rheinland-Pfalz' },
  { name: 'Speyer', zip: '67346', lat: 49.3173, lng: 8.4412, state: 'Rheinland-Pfalz' },
  { name: 'Haßloch', zip: '67454', lat: 49.3622, lng: 8.2578, state: 'Rheinland-Pfalz' },
  { name: 'Germersheim', zip: '76726', lat: 49.2186, lng: 8.3669, state: 'Rheinland-Pfalz' },
  { name: 'Kaiserslautern', zip: '67655', lat: 49.4401, lng: 7.7491, state: 'Rheinland-Pfalz' },
  { name: 'Worms', zip: '67547', lat: 49.6341, lng: 8.3507, state: 'Rheinland-Pfalz' },
  { name: 'Sinzig', zip: '53489', lat: 50.5447, lng: 7.2511, state: 'Rheinland-Pfalz' },

  // Saarland
  { name: 'Saarbrücken', zip: '66111', lat: 49.2402, lng: 6.9969, state: 'Saarland' },
  { name: 'St. Wendel', zip: '66606', lat: 49.4686, lng: 7.1695, state: 'Saarland' },
  { name: 'Lebach', zip: '66822', lat: 49.4106, lng: 6.9122, state: 'Saarland' },
  { name: 'Saarlouis', zip: '66740', lat: 49.3133, lng: 6.7525, state: 'Saarland' },
  { name: 'Homburg', zip: '66424', lat: 49.3264, lng: 7.3389, state: 'Saarland' },

  // Bayern
  { name: 'München', zip: '80331', lat: 48.1351, lng: 11.5820, state: 'Bayern' },
  { name: 'Aschheim', zip: '85609', lat: 48.1742, lng: 11.7167, state: 'Bayern' },
  { name: 'Nürnberg', zip: '90402', lat: 49.4521, lng: 11.0767, state: 'Bayern' },
  { name: 'Augsburg', zip: '86150', lat: 48.3705, lng: 10.8978, state: 'Bayern' },
  { name: 'Würzburg', zip: '97070', lat: 49.7913, lng: 9.9534, state: 'Bayern' },
  { name: 'Regensburg', zip: '93047', lat: 49.0134, lng: 12.1016, state: 'Bayern' },
  { name: 'Erlangen', zip: '91054', lat: 49.5897, lng: 11.0120, state: 'Bayern' },
  { name: 'Bamberg', zip: '96047', lat: 49.8988, lng: 10.9028, state: 'Bayern' },
  { name: 'Ingolstadt', zip: '85049', lat: 48.7665, lng: 11.4258, state: 'Bayern' },
  { name: 'Mömlingen', zip: '63853', lat: 49.8586, lng: 9.0836, state: 'Bayern' },
  { name: 'Kempten (Allgäu)', zip: '87435', lat: 47.7267, lng: 10.3169, state: 'Bayern' },
  { name: 'Krumbach (Schwaben)', zip: '86381', lat: 48.2435, lng: 10.3638, state: 'Bayern' },
  { name: 'Schweinfurt', zip: '97421', lat: 50.0492, lng: 10.2194, state: 'Bayern' },
  { name: 'Ebersberg', zip: '85560', lat: 48.0785, lng: 11.9708, state: 'Bayern' },
  { name: 'Fürth', zip: '90762', lat: 49.4771, lng: 10.9887, state: 'Bayern' },
  { name: 'Rosenheim', zip: '83022', lat: 47.8561, lng: 12.1289, state: 'Bayern' },
  { name: 'Passau', zip: '94032', lat: 48.5667, lng: 13.4319, state: 'Bayern' },
  { name: 'Bayreuth', zip: '95444', lat: 49.9456, lng: 11.5713, state: 'Bayern' },
  { name: 'Unterschleißheim / Lohhof', zip: '85716', lat: 48.2782, lng: 11.5752, state: 'Bayern' },
  { name: 'Unterhaching / Ottobrunn', zip: '82008', lat: 48.0658, lng: 11.6164, state: 'Bayern' },

  // Baden-Württemberg
  { name: 'Stuttgart', zip: '70173', lat: 48.7758, lng: 9.1829, state: 'Baden-Württemberg' },
  { name: 'Esslingen am Neckar', zip: '73728', lat: 48.7427, lng: 9.3071, state: 'Baden-Württemberg' },
  { name: 'Karlsruhe', zip: '76133', lat: 49.0069, lng: 8.4037, state: 'Baden-Württemberg' },
  { name: 'Mannheim', zip: '68159', lat: 49.4875, lng: 8.4660, state: 'Baden-Württemberg' },
  { name: 'Freiburg im Breisgau', zip: '79098', lat: 47.9990, lng: 7.8421, state: 'Baden-Württemberg' },
  { name: 'Heidelberg', zip: '69117', lat: 49.3988, lng: 8.6724, state: 'Baden-Württemberg' },
  { name: 'Ulm', zip: '89073', lat: 48.4011, lng: 9.9876, state: 'Baden-Württemberg' },
  { name: 'Heilbronn', zip: '74072', lat: 49.1427, lng: 9.2109, state: 'Baden-Württemberg' },
  { name: 'Untersteinbach / Pfedelbach', zip: '74629', lat: 49.1525, lng: 9.5286, state: 'Baden-Württemberg' },
  { name: 'Tübingen', zip: '72070', lat: 48.5216, lng: 9.0576, state: 'Baden-Württemberg' },
  { name: 'Konstanz', zip: '78462', lat: 47.6779, lng: 9.1732, state: 'Baden-Württemberg' },
  { name: 'Friedrichshafen', zip: '88045', lat: 47.6542, lng: 9.4815, state: 'Baden-Württemberg' },
  { name: 'Schwäbisch Gmünd', zip: '73525', lat: 48.7995, lng: 9.7982, state: 'Baden-Württemberg' },
  { name: 'Schwäbisch Hall', zip: '74523', lat: 49.1124, lng: 9.7376, state: 'Baden-Württemberg' },
  { name: 'Rottenburg am Neckar', zip: '72108', lat: 48.4775, lng: 8.9345, state: 'Baden-Württemberg' },
  { name: 'Ravensburg', zip: '88212', lat: 47.7811, lng: 9.6106, state: 'Baden-Württemberg' },
  { name: 'Biberach an der Riß', zip: '88400', lat: 48.0981, lng: 9.7885, state: 'Baden-Württemberg' },
  { name: 'Neuffen', zip: '72639', lat: 48.5542, lng: 9.3765, state: 'Baden-Württemberg' },
  { name: 'Offenburg', zip: '77652', lat: 48.4735, lng: 7.9448, state: 'Baden-Württemberg' },
  { name: 'Aalen', zip: '73430', lat: 48.8378, lng: 10.0933, state: 'Baden-Württemberg' },
  { name: 'Hülben', zip: '72584', lat: 48.5186, lng: 9.4050, state: 'Baden-Württemberg' },
];

// Alias for backwards compatibility
export const THURINGIA_CITIES = GERMANY_CITIES;

export function findCityByNameOrZip(input: string): CityLocation | undefined {
  const normalized = input.trim().toLowerCase();
  if (!normalized) return undefined;

  const exact = GERMANY_CITIES.find(
    (c) =>
      c.name.toLowerCase() === normalized ||
      c.zip === normalized ||
      c.name.toLowerCase().startsWith(normalized)
  );
  if (exact) return exact;

  if (/^\d{2,5}$/.test(normalized)) {
    const prefix3 = normalized.slice(0, 3);
    const byZip3 = GERMANY_CITIES.find((c) => c.zip.startsWith(prefix3));
    if (byZip3) return byZip3;
    const prefix2 = normalized.slice(0, 2);
    const byZip2 = GERMANY_CITIES.find((c) => c.zip.startsWith(prefix2));
    if (byZip2) return byZip2;
    const prefix1 = normalized.slice(0, 1);
    return GERMANY_CITIES.find((c) => c.zip.startsWith(prefix1));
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
