import type { GermanState } from '../types/tournament';

export interface StateSeoConfig {
  state: GermanState;
  slug: string;
  aliases?: string[];
  shortName: string;
  capitalCity: string;
  intro: string;
}

export const STATE_SEO_LIST: StateSeoConfig[] = [
  {
    state: 'Baden-Württemberg',
    slug: 'baden-wuerttemberg',
    aliases: ['bawue', 'bw'],
    shortName: 'Baden-Württemberg',
    capitalCity: 'Stuttgart',
    intro:
      'Entdecke Hallen-, Rasen-, Mixed- und Beachvolleyball-Turniere in Baden-Württemberg – von Stuttgart, Karlsruhe und Freiburg bis Rottenburg, Mannheim und Ulm.',
  },
  {
    state: 'Bayern',
    slug: 'bayern',
    aliases: ['by'],
    shortName: 'Bayern',
    capitalCity: 'München',
    intro:
      'Alle Freizeit-, Mixed-, Rasen- und Beachvolleyball-Turniere in Bayern – rund um München, Nürnberg, Augsburg, Würzburg, Regensburg, Kempten und Franken.',
  },
  {
    state: 'Berlin',
    slug: 'berlin',
    aliases: ['be'],
    shortName: 'Berlin',
    capitalCity: 'Berlin',
    intro:
      'Hallen-, Freizeit-, Mixed- und Beachvolleyball-Turniere in Berlin – von BeachMitte über Vereins-Cups bis zu offenen Freizeitserien in der Hauptstadt.',
  },
  {
    state: 'Brandenburg',
    slug: 'brandenburg',
    aliases: ['bb'],
    shortName: 'Brandenburg',
    capitalCity: 'Potsdam',
    intro:
      'Volleyballturniere in Brandenburg – Freizeit-, Mixed- und Beach-Cups in Potsdam, Cottbus, Brandenburg an der Havel, Königs Wusterhausen und Umgebung.',
  },
  {
    state: 'Bremen',
    slug: 'bremen',
    aliases: ['hb'],
    shortName: 'Bremen',
    capitalCity: 'Bremen',
    intro:
      'Freizeit-, Mixed- und Beachvolleyball-Turniere in Bremen und Bremerhaven – inklusive offener Vereinsturniere ohne Spielerpass.',
  },
  {
    state: 'Hamburg',
    slug: 'hamburg',
    aliases: ['hh'],
    shortName: 'Hamburg',
    capitalCity: 'Hamburg',
    intro:
      'Volleyballturniere in Hamburg – von BeachHamburg und Mixed-Hallen-Cups bis zu HVbV- und Freizeit-Turnieren in der Hansestadt.',
  },
  {
    state: 'Hessen',
    slug: 'hessen',
    aliases: ['he'],
    shortName: 'Hessen',
    capitalCity: 'Frankfurt am Main',
    intro:
      'Hallen-, Mixed-, Rasen- und Beachvolleyball-Turniere in Hessen – von Frankfurt, Wiesbaden und Darmstadt bis Kassel, Gießen und Bensheim.',
  },
  {
    state: 'Mecklenburg-Vorpommern',
    slug: 'mecklenburg-vorpommern',
    aliases: ['mv'],
    shortName: 'Mecklenburg-Vorpommern',
    capitalCity: 'Rostock',
    intro:
      'Volleyball- und Beachvolleyball-Turniere in Mecklenburg-Vorpommern – vom Usedom Beach Cup über Rostock und Greifswald bis Schwerin.',
  },
  {
    state: 'Niedersachsen',
    slug: 'niedersachsen',
    aliases: ['ni', 'nds'],
    shortName: 'Niedersachsen',
    capitalCity: 'Hannover',
    intro:
      'Freizeit-, Mixed-, Hallen- und Beachvolleyball-Turniere in Niedersachsen – von Hannover, Braunschweig und Göttingen bis Cuxhaven und Norderney.',
  },
  {
    state: 'Nordrhein-Westfalen',
    slug: 'nrw',
    aliases: ['nordrhein-westfalen'],
    shortName: 'NRW',
    capitalCity: 'Köln',
    intro:
      'Alle Freizeit-, Mixed-, Hallen- und Beachvolleyball-Turniere in Nordrhein-Westfalen (NRW) – von Köln, Düsseldorf, Essen und Bochum bis Münster, Aachen, Dortmund und Paderborn.',
  },
  {
    state: 'Rheinland-Pfalz',
    slug: 'rheinland-pfalz',
    aliases: ['rlp', 'rp'],
    shortName: 'Rheinland-Pfalz',
    capitalCity: 'Mainz',
    intro:
      'Volleyballturniere in Rheinland-Pfalz – Freizeit-, Mixed- und Beach-Cups in Mainz, Trier, Koblenz, Kaiserslautern, Haßloch und Germersheim.',
  },
  {
    state: 'Saarland',
    slug: 'saarland',
    aliases: ['sl'],
    shortName: 'Saarland',
    capitalCity: 'Saarbrücken',
    intro:
      'Hallen-, Mixed- und Beachvolleyball-Turniere im Saarland – Freizeit- und BFS-Turniere rund um Saarbrücken, Saarlouis, Homburg und St. Wendel.',
  },
  {
    state: 'Sachsen',
    slug: 'sachsen',
    aliases: ['sn'],
    shortName: 'Sachsen',
    capitalCity: 'Leipzig',
    intro:
      'Über 30 Volleyballturniere in Sachsen – Freizeit-, Mixed-, Hallen- und Beachvolleyball-Cups in Leipzig, Dresden, Chemnitz, Zwickau, Bautzen und dem Erzgebirge.',
  },
  {
    state: 'Sachsen-Anhalt',
    slug: 'sachsen-anhalt',
    aliases: ['st'],
    shortName: 'Sachsen-Anhalt',
    capitalCity: 'Magdeburg',
    intro:
      'Volleyballturniere in Sachsen-Anhalt – Freizeit-, Mixed- und Beach-Cups rund um Magdeburg, Halle (Saale), Dessau, Wernigerode und Quedlinburg.',
  },
  {
    state: 'Schleswig-Holstein',
    slug: 'schleswig-holstein',
    aliases: ['sh'],
    shortName: 'Schleswig-Holstein',
    capitalCity: 'Kiel',
    intro:
      'Volleyball- und Beachvolleyball-Turniere in Schleswig-Holstein – von Kiel, Lübeck und Flensburg bis zu den Strand-Cups an Nord- und Ostsee.',
  },
  {
    state: 'Thüringen',
    slug: 'thueringen',
    aliases: ['th'],
    shortName: 'Thüringen',
    capitalCity: 'Erfurt',
    intro:
      'Über 30 Volleyballturniere in Thüringen – Freizeit-, Mixed-, 24h-, Hallen- und Beachvolleyball-Turniere in Erfurt, Jena, Weimar, Gera, Gotha, Arnstadt und Südthüringen.',
  },
];

export function getStateSeoConfig(
  state: GermanState
): StateSeoConfig | undefined {
  return STATE_SEO_LIST.find((entry) => entry.state === state);
}

export function getPathForState(state: GermanState | 'all'): string {
  if (state === 'all') return '/';
  const entry = getStateSeoConfig(state);
  return entry ? `/${entry.slug}` : '/';
}

export function getStateFromPathname(pathname: string): GermanState | 'all' {
  const clean = pathname
    .toLowerCase()
    .replace(/^\/+|\/+$/g, '')
    .replace(/\.html$/, '');

  if (!clean) return 'all';

  const found = STATE_SEO_LIST.find(
    (entry) => entry.slug === clean || entry.aliases?.includes(clean)
  );
  return found ? found.state : 'all';
}
