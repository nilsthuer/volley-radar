#!/usr/bin/env node
/**
 * VolleyRadar – Vollautomatischer Turnier-Check (Täglicher Autopilot)
 *
 * Prüft jeden Morgen alle offiziellen Vereins- und Verbandsseiten:
 * - Erkennt automatisch neue Zukunfts-Termine (dynamisch für heute bis +24 Monate, also 2026, 2027, 2028+)
 * - Erkennt eindeutige Status-Signale ("ausgebucht", "Warteliste", "wenige Plätze", "Anmeldung offen")
 *   ohne Fehlalarme bei allgemeinen Spielberichten ("belegt Platz 3")
 * - Erkennt Team-Belegungen (z. B. "14 von 16 Teams" -> bei 16/16 automatisch ausgebucht)
 * - Unterscheidet dedizierte Turnier-/Vereinsseiten von Sammelportalen (sharedPortal)
 * - Speichert das Ergebnis in src/data/liveChecks.json; GitHub Actions pusht automatisch
 *   und Vercel baut alle Seiten inkl. der 16 Google-Bundesland-Seiten vollautomatisch neu.
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const TOURNAMENTS_DIR = path.join(ROOT, 'src', 'data', 'tournaments');
const OUTPUT_FILE = path.join(ROOT, 'src', 'data', 'liveChecks.json');

const REQUEST_TIMEOUT_MS = 9000;
const CONCURRENCY = 8;

function getTodayIsoBerlin() {
  const formatter = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Europe/Berlin',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(new Date()); // YYYY-MM-DD
}

function addMonthsIso(isoDate, months) {
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1 + months, d));
  return dt.toISOString().slice(0, 10);
}

function extractTournamentTargets() {
  const files = fs
    .readdirSync(TOURNAMENTS_DIR)
    .filter((f) => f.endsWith('.ts'))
    .sort();
  const items = [];

  for (const file of files) {
    const tsContent = fs
      .readFileSync(path.join(TOURNAMENTS_DIR, file), 'utf8')
      .replace(/\r\n/g, '\n');
    const blocks = tsContent.split(/\n\s*\{\n\s*id:\s*'/).slice(1);

    for (const block of blocks) {
      const idMatch = block.match(/^([^']+)'/);
      const titleMatch = block.match(/\btitle:\s*'([^']+)'/);
      const urlMatch = block.match(/\bregistrationUrl:\s*'([^']+)'/);
      const dateMatch = block.match(/\bdate:\s*'([^']+)'/);
      const confirmedMatch = block.match(/\bdateConfirmed:\s*(true|false)/);
      if (!idMatch || !urlMatch) continue;

      items.push({
        id: idMatch[1],
        title: titleMatch ? titleMatch[1] : idMatch[1],
        url: urlMatch[1],
        date: dateMatch ? dateMatch[1] : '',
        dateConfirmed: confirmedMatch ? confirmedMatch[1] === 'true' : true,
      });
    }
  }
  return items;
}

function stripHtmlToText(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseGermanDateToIso(ddMmYyyy) {
  const m = ddMmYyyy.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
  if (!m) return null;
  const day = Number(m[1]);
  const month = Number(m[2]);
  const year = Number(m[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const dt = new Date(Date.UTC(year, month - 1, day));
  if (
    dt.getUTCFullYear() !== year ||
    dt.getUTCMonth() !== month - 1 ||
    dt.getUTCDate() !== day
  ) {
    return null;
  }
  return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function analyzePageText(text, todayIso, maxFutureIso) {
  const lower = text.toLowerCase();

  // 1. Dynamische Datumserkennung für alle zukünftigen Termine (heute bis +24 Monate)
  const rawGermanDates =
    text.match(/\b(0?[1-9]|[12]\d|3[01])\.(0?[1-9]|1[0-2])\.(202[6-9]|203\d)\b/g) || [];
  const futureIsoSet = new Set();
  const dates2027Set = new Set();

  for (const raw of rawGermanDates) {
    if (raw.endsWith('.2027')) dates2027Set.add(raw);
    const iso = parseGermanDateToIso(raw);
    if (iso && iso >= todayIso && iso <= maxFutureIso) {
      futureIsoSet.add(iso);
    }
  }

  const foundFutureDates = Array.from(futureIsoSet).sort().slice(0, 8);
  const foundDates2027 = Array.from(dates2027Set).slice(0, 5);

  // 2. Team-Belegung erkennen (z. B. "14 von 16 Teams" oder "16 / 16 Mannschaften")
  let spotsHint = null;
  let detectedRegisteredTeams = null;
  let detectedMaxTeams = null;

  const spotsMatch = text.match(
    /\b(\d{1,2})\s*(?:von|\/)\s*(\d{1,2})\s*(?:Teams|Mannschaften|Startpl[aä]tz\w*)/i
  );
  if (spotsMatch) {
    const reg = Number(spotsMatch[1]);
    const max = Number(spotsMatch[2]);
    if (max >= 4 && max <= 128 && reg >= 0 && reg <= max) {
      detectedRegisteredTeams = reg;
      detectedMaxTeams = max;
      spotsHint = `${reg} / ${max} Teams`;
    }
  } else {
    const freeMatch = text.match(/\bnoch\s+(\d{1,2})\s+(?:freie\s+)?Pl[aä]tze/i);
    if (freeMatch) {
      spotsHint = `Noch ${freeMatch[1]} Plätze frei`;
    }
  }

  // 3. Präzise Status-Signale (ohne Fehlalarme wie "belegt Platz 3" in Spielberichten!)
  let detectedStatus = null;
  const isExplicitlyFull =
    /\b(turnier\s+(ist\s+)?ausgebucht|komplett\s+ausgebucht|leider\s+ausgebucht|bereits\s+ausgebucht|vollst[aä]ndig\s+ausgebucht|restlos\s+ausgebucht|alle\s+(start)?pl[aä]tze\s+(sind\s+)?(vergeben|belegt)|keine\s+(freien\s+)?(start)?pl[aä]tze\s+mehr|anmeldung\s+(ist\s+)?geschlossen|meldeschluss\s+erreicht|teilnehmerfeld\s+(ist\s+)?voll)\b/i.test(
      lower
    );
  const isSlotsFull =
    detectedRegisteredTeams !== null &&
    detectedMaxTeams !== null &&
    detectedRegisteredTeams >= detectedMaxTeams;

  if (isExplicitlyFull || isSlotsFull) {
    detectedStatus = 'full';
  } else if (/\b(warteliste|nachr[uü]ckerliste)\b/i.test(lower)) {
    detectedStatus = 'waitlist';
  } else if (
    /\b(wenige\s+(freie\s+)?pl[aä]tze|restpl[aä]tze|noch\s+[1-3]\s+(freie\s+)?pl[aä]tze)\b/i.test(
      lower
    )
  ) {
    detectedStatus = 'few_spots';
  } else if (
    /\b(anmeldung\s+(ist\s+)?offen|anmeldung\s+ge[öo]ffnet|jetzt\s+anmelden|anmeldeformular|freie\s+startpl[aä]tze)\b/i.test(
      lower
    )
  ) {
    detectedStatus = 'open';
  }

  // Content hash (normalisiert) zum Erkennen von Änderungen
  const contentHash = crypto
    .createHash('sha256')
    .update(text.slice(0, 20000))
    .digest('hex')
    .slice(0, 12);

  return {
    foundDates2027,
    foundFutureDates,
    detectedStatus,
    detectedRegisteredTeams,
    detectedMaxTeams,
    spotsHint,
    contentHash,
  };
}

function pickSuggestedDate(target, foundFutureDates, isSharedPortal) {
  if (isSharedPortal || !foundFutureDates || foundFutureDates.length === 0) {
    return null;
  }
  // Genau ein zukünftiges Datum auf einer dedizierten Turnierseite -> sehr zuverlässig
  if (foundFutureDates.length === 1) {
    return foundFutureDates[0];
  }
  // Bei mehreren Daten: wähle ein Datum im erwarteten Turniermonat (±1 Monat)
  if (target.date && /^\d{4}-\d{2}-\d{2}$/.test(target.date)) {
    const expectedMonth = Number(target.date.slice(5, 7));
    const match = foundFutureDates.find((iso) => {
      const m = Number(iso.slice(5, 7));
      const diff = Math.min(Math.abs(m - expectedMonth), 12 - Math.abs(m - expectedMonth));
      return diff <= 1;
    });
    if (match) return match;
  }
  return null;
}

async function fetchUrlSafe(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const res = await fetch(url, {
      signal: controller.signal,
      redirect: 'follow',
      headers: {
        'User-Agent': 'VolleyRadarBot/1.0 (+https://volleyradar.de; Tournament Calendar Checker)',
        Accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'de-DE,de;q=0.9',
      },
    });
    if (!res.ok) {
      return { ok: false, status: res.status, text: '' };
    }
    const html = await res.text();
    return { ok: true, status: res.status, text: stripHtmlToText(html) };
  } catch (err) {
    return {
      ok: false,
      status: 0,
      error: err instanceof Error ? err.message : 'Fetch fehlgeschlagen',
      text: '',
    };
  } finally {
    clearTimeout(timer);
  }
}

async function fetchSupabaseSubmittedTargets() {
  const supabaseUrl = process.env.VITE_SUPABASE_URL;
  const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseKey) return [];

  try {
    const res = await fetch(
      `${supabaseUrl}/rest/v1/tournaments?approved=eq.true&select=id,title,date,registration_url,date_confirmed`,
      {
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
        },
      }
    );
    if (!res.ok) return [];
    const rows = await res.json();
    if (!Array.isArray(rows)) return [];
    return rows
      .filter((r) => r.id && r.registration_url)
      .map((r) => ({
        id: String(r.id),
        title: String(r.title || r.id),
        date: String(r.date || ''),
        url: String(r.registration_url),
        dateConfirmed: Boolean(r.date_confirmed),
      }));
  } catch {
    return [];
  }
}

async function main() {
  const todayIso = getTodayIsoBerlin();
  const maxFutureIso = addMonthsIso(todayIso, 24);

  const localTargets = extractTournamentTargets();
  const cloudTargets = await fetchSupabaseSubmittedTargets();
  const seenIds = new Set(localTargets.map((t) => t.id));
  const targets = [
    ...localTargets,
    ...cloudTargets.filter((t) => !seenIds.has(t.id)),
  ];

  // Zähle, wie viele Turniere dieselbe URL teilen (>=3 = Sammelportal/Verband)
  const urlUsageCount = new Map();
  for (const t of targets) {
    urlUsageCount.set(t.url, (urlUsageCount.get(t.url) ?? 0) + 1);
  }

  let previous = { checkedAt: null, results: {} };
  if (fs.existsSync(OUTPUT_FILE)) {
    try {
      previous = JSON.parse(fs.readFileSync(OUTPUT_FILE, 'utf8'));
    } catch {
      // ignore invalid previous json
    }
  }

  const uniqueUrls = Array.from(new Set(targets.map((t) => t.url)));
  console.log(
    `[VolleyRadar] Prüfe ${uniqueUrls.length} eindeutige Quellen für ${targets.length} Turniere (Stichtag ${todayIso}) ...`
  );

  const urlCache = new Map();
  for (let i = 0; i < uniqueUrls.length; i += CONCURRENCY) {
    const batch = uniqueUrls.slice(i, i + CONCURRENCY);
    await Promise.all(
      batch.map(async (url) => {
        const res = await fetchUrlSafe(url);
        if (res.ok) {
          const analysis = analyzePageText(res.text, todayIso, maxFutureIso);
          urlCache.set(url, { reachable: true, httpStatus: res.status, ...analysis });
          console.log(
            `  ✓ ${url} (HTTP ${res.status}) -> Zukunfts-Termine: ${analysis.foundFutureDates.length}, Status: ${analysis.detectedStatus ?? '-'}`
          );
        } else {
          urlCache.set(url, {
            reachable: false,
            httpStatus: res.status,
            error: res.error || `HTTP ${res.status}`,
            foundDates2027: [],
            foundFutureDates: [],
            detectedStatus: null,
            detectedRegisteredTeams: null,
            detectedMaxTeams: null,
            spotsHint: null,
            contentHash: null,
          });
          console.log(`  ✗ ${url} (${res.error || `HTTP ${res.status}`})`);
        }
      })
    );
  }

  const nowIso = new Date().toISOString();
  const results = {};
  let changedCount = 0;

  for (const t of targets) {
    const info = urlCache.get(t.url);
    const prev = previous.results?.[t.id];
    const sharedPortal = (urlUsageCount.get(t.url) ?? 1) >= 3;
    const pageChanged =
      Boolean(prev?.contentHash) &&
      Boolean(info?.contentHash) &&
      prev.contentHash !== info.contentHash;

    if (pageChanged) changedCount++;

    const suggestedDate = pickSuggestedDate(
      t,
      info.foundFutureDates,
      sharedPortal
    );

    results[t.id] = {
      url: t.url,
      reachable: info.reachable,
      httpStatus: info.httpStatus,
      foundDates2027: info.foundDates2027,
      foundFutureDates: info.foundFutureDates,
      suggestedDate,
      detectedStatus: info.detectedStatus,
      detectedRegisteredTeams: info.detectedRegisteredTeams,
      detectedMaxTeams: info.detectedMaxTeams,
      spotsHint: info.spotsHint,
      sharedPortal,
      contentHash: info.contentHash,
      pageChanged,
      checkedAt: nowIso,
    };
  }

  const payload = {
    checkedAt: nowIso,
    totalTournaments: targets.length,
    uniqueSources: uniqueUrls.length,
    reachableSources: Array.from(urlCache.values()).filter((v) => v.reachable).length,
    changedCount,
    results,
  };

  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(payload, null, 2) + '\n', 'utf8');
  console.log(
    `\n[VolleyRadar] Fertig! ${payload.reachableSources}/${payload.uniqueSources} Quellen erreichbar, ${changedCount} Änderungen erkannt -> src/data/liveChecks.json`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
