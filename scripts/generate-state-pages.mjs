#!/usr/bin/env node
/**
 * VolleyRadar – Static 16-State SEO Page & Sitemap Generator (Autopilot-Synced)
 *
 * Runs automatically after `vite build`:
 * 1. Parses all tournament data files under src/data/tournaments/*.ts
 * 2. Applies src/data/liveChecks.json autopilot updates and automatically excludes
 *    expired (past) and full (ausgebucht) tournaments — 100% synced with App.tsx!
 * 3. Generates 16 real static HTML files in dist/<slug>.html (served cleanly at /<slug> via Vercel cleanUrls)
 * 4. Writes a 17-URL sitemap.xml into both dist/sitemap.xml and public/sitemap.xml.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT, 'dist');
const PUBLIC_DIR = path.join(ROOT, 'public');
const TOURNAMENTS_DIR = path.join(ROOT, 'src', 'data', 'tournaments');
const LIVE_CHECKS_PATH = path.join(ROOT, 'src', 'data', 'liveChecks.json');
const BASE_URL = 'https://volleyradar.de';

const STATES = [
  {
    state: 'Baden-Württemberg',
    slug: 'baden-wuerttemberg',
    intro:
      'Entdecke Hallen-, Rasen-, Mixed- und Beachvolleyball-Turniere in Baden-Württemberg – von Stuttgart, Karlsruhe und Freiburg bis Rottenburg, Mannheim und Ulm.',
  },
  {
    state: 'Bayern',
    slug: 'bayern',
    intro:
      'Alle Freizeit-, Mixed-, Rasen- und Beachvolleyball-Turniere in Bayern – rund um München, Nürnberg, Augsburg, Würzburg, Regensburg, Kempten und Franken.',
  },
  {
    state: 'Berlin',
    slug: 'berlin',
    intro:
      'Hallen-, Freizeit-, Mixed- und Beachvolleyball-Turniere in Berlin – von BeachMitte über Vereins-Cups bis zu offenen Freizeitserien in der Hauptstadt.',
  },
  {
    state: 'Brandenburg',
    slug: 'brandenburg',
    intro:
      'Volleyballturniere in Brandenburg – Freizeit-, Mixed- und Beach-Cups in Potsdam, Cottbus, Brandenburg an der Havel, Königs Wusterhausen und Umgebung.',
  },
  {
    state: 'Bremen',
    slug: 'bremen',
    intro:
      'Freizeit-, Mixed- und Beachvolleyball-Turniere in Bremen und Bremerhaven – inklusive offener Vereinsturniere ohne Spielerpass.',
  },
  {
    state: 'Hamburg',
    slug: 'hamburg',
    intro:
      'Volleyballturniere in Hamburg – von BeachHamburg und Mixed-Hallen-Cups bis zu HVbV- und Freizeit-Turnieren in der Hansestadt.',
  },
  {
    state: 'Hessen',
    slug: 'hessen',
    intro:
      'Hallen-, Mixed-, Rasen- und Beachvolleyball-Turniere in Hessen – von Frankfurt, Wiesbaden und Darmstadt bis Kassel, Gießen und Bensheim.',
  },
  {
    state: 'Mecklenburg-Vorpommern',
    slug: 'mecklenburg-vorpommern',
    intro:
      'Volleyball- und Beachvolleyball-Turniere in Mecklenburg-Vorpommern – vom Usedom Beach Cup über Rostock und Greifswald bis Schwerin.',
  },
  {
    state: 'Niedersachsen',
    slug: 'niedersachsen',
    intro:
      'Freizeit-, Mixed-, Hallen- und Beachvolleyball-Turniere in Niedersachsen – von Hannover, Braunschweig und Göttingen bis Cuxhaven und Norderney.',
  },
  {
    state: 'Nordrhein-Westfalen',
    slug: 'nrw',
    intro:
      'Alle Freizeit-, Mixed-, Hallen- und Beachvolleyball-Turniere in Nordrhein-Westfalen (NRW) – von Köln, Düsseldorf, Essen und Bochum bis Münster, Aachen, Dortmund und Paderborn.',
  },
  {
    state: 'Rheinland-Pfalz',
    slug: 'rheinland-pfalz',
    intro:
      'Volleyballturniere in Rheinland-Pfalz – Freizeit-, Mixed- und Beach-Cups in Mainz, Trier, Koblenz, Kaiserslautern, Haßloch und Germersheim.',
  },
  {
    state: 'Saarland',
    slug: 'saarland',
    intro:
      'Hallen-, Mixed- und Beachvolleyball-Turniere im Saarland – Freizeit- und BFS-Turniere rund um Saarbrücken, Saarlouis, Homburg und St. Wendel.',
  },
  {
    state: 'Sachsen',
    slug: 'sachsen',
    intro:
      'Über 30 Volleyballturniere in Sachsen – Freizeit-, Mixed-, Hallen- und Beachvolleyball-Cups in Leipzig, Dresden, Chemnitz, Zwickau, Bautzen und dem Erzgebirge.',
  },
  {
    state: 'Sachsen-Anhalt',
    slug: 'sachsen-anhalt',
    intro:
      'Volleyballturniere in Sachsen-Anhalt – Freizeit-, Mixed- und Beach-Cups rund um Magdeburg, Halle (Saale), Dessau, Wernigerode und Quedlinburg.',
  },
  {
    state: 'Schleswig-Holstein',
    slug: 'schleswig-holstein',
    intro:
      'Volleyball- und Beachvolleyball-Turniere in Schleswig-Holstein – von Kiel, Lübeck und Flensburg bis zu den Strand-Cups an Nord- und Ostsee.',
  },
  {
    state: 'Thüringen',
    slug: 'thueringen',
    intro:
      'Über 30 Volleyballturniere in Thüringen – Freizeit-, Mixed-, 24h-, Hallen- und Beachvolleyball-Turniere in Erfurt, Jena, Weimar, Gera, Gotha, Arnstadt und Südthüringen.',
  },
];

function getTodayIsoBerlin() {
  return new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Europe/Berlin',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function loadLiveChecks() {
  if (!fs.existsSync(LIVE_CHECKS_PATH)) return { results: {} };
  try {
    return JSON.parse(fs.readFileSync(LIVE_CHECKS_PATH, 'utf8'));
  } catch {
    return { results: {} };
  }
}

function extractActiveTournaments(todayIso, liveChecks) {
  const files = fs
    .readdirSync(TOURNAMENTS_DIR)
    .filter((f) => f.endsWith('.ts'))
    .sort();
  const active = [];
  let hiddenExpired = 0;
  let hiddenFull = 0;

  for (const file of files) {
    const content = fs
      .readFileSync(path.join(TOURNAMENTS_DIR, file), 'utf8')
      .replace(/\r\n/g, '\n');
    const blocks = content.split(/\n\s*\{\n\s*id:\s*'/).slice(1);

    for (const block of blocks) {
      const id = block.match(/^([^']+)'/)?.[1];
      const title = block.match(/\btitle:\s*'([^']+)'/)?.[1];
      const city = block.match(/\bcity:\s*'([^']+)'/)?.[1] || '';
      const state = block.match(/\bstate:\s*'([^']+)'/)?.[1];
      const surface = block.match(/\bsurface:\s*'([^']+)'/)?.[1] || 'halle';
      let date = block.match(/\bdate:\s*'([^']+)'/)?.[1] || '';
      let endDate = block.match(/\bendDate:\s*'([^']+)'/)?.[1] || '';
      const confirmedRaw = block.match(/\bdateConfirmed:\s*(true|false)/)?.[1];
      let dateConfirmed = confirmedRaw ? confirmedRaw === 'true' : true;
      let registrationStatus =
        block.match(/\bregistrationStatus:\s*'([^']+)'/)?.[1] || 'open';
      let maxTeams = Number(block.match(/\bmaxTeams:\s*(\d+)/)?.[1] || 0);
      const regRaw = block.match(/\bregisteredTeams:\s*(\d+)/)?.[1];
      let registeredTeams = regRaw ? Number(regRaw) : null;
      const organizer = block.match(/\borganizer:\s*'([^']+)'/)?.[1] || '';
      if (!id || !title || !state) continue;

      const live = liveChecks.results?.[id];
      if (live && live.reachable && !live.sharedPortal) {
        const effectiveEndBefore = endDate || date;
        const expiredBefore = Boolean(effectiveEndBefore && effectiveEndBefore < todayIso);
        if (
          live.suggestedDate &&
          live.suggestedDate >= todayIso &&
          (!dateConfirmed || expiredBefore)
        ) {
          date = live.suggestedDate;
          endDate = '';
          dateConfirmed = true;
          if (registrationStatus === 'announced' || expiredBefore) {
            registrationStatus = 'open';
          }
        }
        if (
          typeof live.detectedRegisteredTeams === 'number' &&
          typeof live.detectedMaxTeams === 'number' &&
          live.detectedMaxTeams >= 4
        ) {
          registeredTeams = live.detectedRegisteredTeams;
          maxTeams = live.detectedMaxTeams;
          if (registeredTeams >= maxTeams) {
            registrationStatus = 'full';
          }
        }
        if (live.detectedStatus) {
          registrationStatus = live.detectedStatus;
        }
      }

      const effectiveEnd = endDate || date;
      if (effectiveEnd && effectiveEnd < todayIso) {
        hiddenExpired++;
        continue;
      }
      if (
        registrationStatus === 'full' ||
        (registeredTeams !== null && maxTeams > 0 && registeredTeams >= maxTeams)
      ) {
        hiddenFull++;
        continue;
      }

      active.push({ id, title, city, state, surface, date, organizer });
    }
  }
  return { active, hiddenExpired, hiddenFull };
}

function buildStateNavHtml(countsByState) {
  const items = STATES.map((s) => {
    const c = countsByState.get(s.state) ?? 0;
    return `<li><a href="/${s.slug}">Volleyballturniere in ${escapeHtml(s.state)} (${c})</a></li>`;
  }).join('');
  return `<nav aria-label="Volleyballturniere nach Bundesland"><h2>Alle 16 Bundesländer</h2><ul><li><a href="/">Alle Volleyballturniere in Deutschland</a></li>${items}</ul></nav>`;
}

function main() {
  const indexHtmlPath = path.join(DIST_DIR, 'index.html');
  if (!fs.existsSync(indexHtmlPath)) {
    throw new Error('dist/index.html not found — run vite build first.');
  }

  const todayIso = getTodayIsoBerlin();
  const liveChecks = loadLiveChecks();
  const baseHtml = fs.readFileSync(indexHtmlPath, 'utf8');
  const { active: tournaments, hiddenExpired, hiddenFull } = extractActiveTournaments(
    todayIso,
    liveChecks
  );
  const byState = new Map();
  const countsByState = new Map();

  for (const t of tournaments) {
    if (!byState.has(t.state)) byState.set(t.state, []);
    byState.get(t.state).push(t);
    countsByState.set(t.state, (countsByState.get(t.state) ?? 0) + 1);
  }

  const stateNavHtml = buildStateNavHtml(countsByState);

  // 1. Add crawlable static fallback links into dist/index.html
  const homeFallback = `<main style="max-width:960px;margin:0 auto;padding:24px;font-family:sans-serif"><h1>Alle Volleyballturniere in Deutschland (${tournaments.length} aktive Turniere)</h1><p>Freizeit-, Mixed-, Hallen-, Rasen- und Beachvolleyball-Turniere in allen 16 Bundesländern mit interaktiver Karte, Umkreissuche und täglicher Quellprüfung.</p>${stateNavHtml}</main>`;
  const updatedHomeHtml = baseHtml.replace(
    '<div id="root"></div>',
    `<div id="root">${homeFallback}</div>`
  );
  fs.writeFileSync(indexHtmlPath, updatedHomeHtml, 'utf8');

  // 2. Generate 16 static state HTML pages in dist/<slug>.html
  for (const entry of STATES) {
    const stateTournaments = byState.get(entry.state) ?? [];
    const count = stateTournaments.length;
    const uniqueCities = Array.from(
      new Set(stateTournaments.map((t) => t.city).filter(Boolean))
    ).slice(0, 6);

    const pageUrl = `${BASE_URL}/${entry.slug}`;
    const pageTitle = `Volleyballturniere in ${entry.state} (${count} Turniere) – Halle, Beach & Mixed | VolleyRadar`;
    const pageDescription =
      uniqueCities.length > 0
        ? `${count} aktive Freizeit-, Mixed-, Hallen-, Rasen- & Beachvolleyball-Turniere in ${entry.state} (u. a. ${uniqueCities.join(', ')}). Mit interaktiver Karte, Spielerpass-Check & Termin-Erinnerung.`
        : entry.intro;

    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: `Volleyballturniere in ${entry.state}`,
      url: pageUrl,
      inLanguage: 'de-DE',
      description: pageDescription,
      isPartOf: {
        '@type': 'WebSite',
        name: 'VolleyRadar',
        url: `${BASE_URL}/`,
      },
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: count,
        itemListElement: stateTournaments.slice(0, 35).map((t, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: `${t.title}${t.city ? ` (${t.city})` : ''}`,
        })),
      },
    };

    const tournamentListHtml = stateTournaments
      .map(
        (t) =>
          `<li><strong>${escapeHtml(t.title)}</strong>${t.city ? ` – ${escapeHtml(t.city)}` : ''}${t.organizer ? ` (${escapeHtml(t.organizer)})` : ''}</li>`
      )
      .join('');

    const staticFallback = `<main style="max-width:960px;margin:0 auto;padding:24px;font-family:sans-serif"><h1>Volleyballturniere in ${escapeHtml(entry.state)} (${count} Turniere)</h1><p>${escapeHtml(entry.intro)}</p><ul>${tournamentListHtml}</ul>${stateNavHtml}</main>`;

    let html = baseHtml;
    html = html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(pageTitle)}</title>`);
    html = html.replace(
      /<meta\s+name="description"\s+content="[\s\S]*?"\s*\/>/,
      `<meta name="description" content="${escapeHtml(pageDescription)}" />`
    );
    html = html.replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/,
      `<link rel="canonical" href="${pageUrl}" />`
    );
    html = html.replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:url" content="${pageUrl}" />`
    );
    html = html.replace(
      /<meta\s+property="og:title"\s+content="[\s\S]*?"\s*\/>/,
      `<meta property="og:title" content="${escapeHtml(pageTitle)}" />`
    );
    html = html.replace(
      /<meta\s+property="og:description"\s+content="[\s\S]*?"\s*\/>/,
      `<meta property="og:description" content="${escapeHtml(pageDescription)}" />`
    );
    html = html.replace(
      /<meta\s+name="twitter:title"\s+content="[\s\S]*?"\s*\/>/,
      `<meta name="twitter:title" content="${escapeHtml(pageTitle)}" />`
    );
    html = html.replace(
      /<meta\s+name="twitter:description"\s+content="[\s\S]*?"\s*\/>/,
      `<meta name="twitter:description" content="${escapeHtml(pageDescription)}" />`
    );
    html = html.replace(
      /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
      `<script type="application/ld+json">\n${JSON.stringify(jsonLd, null, 2)}\n    </script>`
    );
    html = html.replace('<div id="root"></div>', `<div id="root">${staticFallback}</div>`);

    const outPath = path.join(DIST_DIR, `${entry.slug}.html`);
    fs.writeFileSync(outPath, html, 'utf8');
  }

  // 3. Generate 17-URL sitemap.xml in both dist/ and public/
  const urlEntries = [
    `  <url>\n    <loc>${BASE_URL}/</loc>\n    <lastmod>${todayIso}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>1.0</priority>\n  </url>`,
    ...STATES.map((entry) => {
      const count = countsByState.get(entry.state) ?? 0;
      const priority = count >= 20 ? '0.9' : '0.8';
      return `  <url>\n    <loc>${BASE_URL}/${entry.slug}</loc>\n    <lastmod>${todayIso}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
    }),
  ].join('\n');

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlEntries}\n</urlset>\n`;
  fs.writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemapXml, 'utf8');
  fs.writeFileSync(path.join(PUBLIC_DIR, 'sitemap.xml'), sitemapXml, 'utf8');

  console.log(
    `[VolleyRadar SEO] Generated ${STATES.length} static state pages + 17-URL sitemap.xml (${tournaments.length} active, ${hiddenExpired} expired hidden, ${hiddenFull} full hidden).`
  );
}

main();
