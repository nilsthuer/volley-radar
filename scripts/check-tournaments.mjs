#!/usr/bin/env node
/**
 * VolleyRadar – Automatischer Turnier-Check (Zyklus-Skript)
 *
 * Prüft regelmäßig die offiziellen Vereins- und Verbandsseiten aller Turniere:
 * - Erkennt neue 2027-Datumsmuster (z. B. "12.06.2027")
 * - Erkennt Status-Signale ("ausgebucht", "Warteliste", "Anmeldung offen", "noch X Plätze")
 * - Erkennt mögliche Teilnehmerzahlen (z. B. "12 von 16 Teams" oder "14/16")
 * - Speichert einen Änderungsbericht in src/data/liveChecks.json
 *
 * Kann lokal über `npm run check-tournaments` oder vollautomatisch
 * über GitHub Actions (.github/workflows/update-tournaments.yml) laufen.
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
      const titleMatch = block.match(/title:\s*'([^']+)'/);
      const urlMatch = block.match(/registrationUrl:\s*'([^']+)'/);
      const confirmedMatch = block.match(/dateConfirmed:\s*(true|false)/);
      if (!idMatch || !urlMatch) continue;

      items.push({
        id: idMatch[1],
        title: titleMatch ? titleMatch[1] : idMatch[1],
        url: urlMatch[1],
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

function analyzePageText(text) {
  const lower = text.toLowerCase();

  // 1. Suche nach konkreten 2027-Daten im deutschen Format (TT.MM.2027)
  const dateMatches = Array.from(
    new Set(text.match(/\b(0?[1-9]|[12]\d|3[01])\.(0?[1-9]|1[0-2])\.2027\b/g) || [])
  ).slice(0, 5);

  // 2. Suche nach typischen Status-Signalen
  let detectedStatus = null;
  if (/(ausgebucht|keine\s+pl[aä]tze\s+mehr|meldeschluss\s+erreicht|belegt)/i.test(lower)) {
    detectedStatus = 'full';
  } else if (/(warteliste|nachr[uü]cker)/i.test(lower)) {
    detectedStatus = 'waitlist';
  } else if (/(wenige\s+pl[aä]tze|restpl[aä]tze|noch\s+[1-3]\s+pl[aä]tze)/i.test(lower)) {
    detectedStatus = 'few_spots';
  } else if (/(anmeldung\s+offen|jetzt\s+anmelden|anmeldeformular|freie\s+pl[aä]tze)/i.test(lower)) {
    detectedStatus = 'open';
  }

  // 3. Suche nach Team-Zahlen (z. B. "12 von 16 Teams" oder "14 / 16 Mannschaften")
  let spotsHint = null;
  const spotsMatch = text.match(
    /\b(\d{1,2})\s*(?:von|\/)\s*(\d{1,2})\s*(?:Teams|Mannschaften|Startpl[aä]tz\w*)/i
  );
  if (spotsMatch) {
    spotsHint = `${spotsMatch[1]} / ${spotsMatch[2]} Teams`;
  } else {
    const freeMatch = text.match(/\bnoch\s+(\d{1,2})\s+(?:freie\s+)?Pl[aä]tze/i);
    if (freeMatch) {
      spotsHint = `Noch ${freeMatch[1]} Plätze frei`;
    }
  }

  // Content hash (normalisiert) zum Erkennen von Änderungen
  const contentHash = crypto
    .createHash('sha256')
    .update(text.slice(0, 20000))
    .digest('hex')
    .slice(0, 12);

  return {
    foundDates2027: dateMatches,
    detectedStatus,
    spotsHint,
    contentHash,
  };
}

async function fetchUrlSafe(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const res = await fetch(url, {
      signal: controller.signal,
      redirect: 'follow',
      headers: {
        'User-Agent': 'VolleyRadarBot/0.1 (+https://volleyradar.de; Tournament Calendar Checker)',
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
      `${supabaseUrl}/rest/v1/tournaments?approved=eq.true&select=id,title,registration_url,date_confirmed`,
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
        url: String(r.registration_url),
        dateConfirmed: Boolean(r.date_confirmed),
      }));
  } catch {
    return [];
  }
}

async function main() {
  const localTargets = extractTournamentTargets();
  const cloudTargets = await fetchSupabaseSubmittedTargets();
  const seenIds = new Set(localTargets.map((t) => t.id));
  const targets = [
    ...localTargets,
    ...cloudTargets.filter((t) => !seenIds.has(t.id)),
  ];

  let previous = { checkedAt: null, results: {} };
  if (fs.existsSync(OUTPUT_FILE)) {
    try {
      previous = JSON.parse(fs.readFileSync(OUTPUT_FILE, 'utf8'));
    } catch {
      // ignore invalid previous json
    }
  }

  // Dedupliziere URLs (viele Turniere verweisen auf tv-v.de oder ssvb.org)
  const uniqueUrls = Array.from(new Set(targets.map((t) => t.url)));
  console.log(
    `[VolleyRadar] Prüfe ${uniqueUrls.length} eindeutige Quellen für ${targets.length} Turniere ...`
  );

  const urlCache = new Map();
  for (let i = 0; i < uniqueUrls.length; i += CONCURRENCY) {
    const batch = uniqueUrls.slice(i, i + CONCURRENCY);
    await Promise.all(
      batch.map(async (url) => {
        const res = await fetchUrlSafe(url);
        if (res.ok) {
          const analysis = analyzePageText(res.text);
          urlCache.set(url, { reachable: true, httpStatus: res.status, ...analysis });
          console.log(
            `  ✓ ${url} (HTTP ${res.status}) -> 2027-Termine: ${analysis.foundDates2027.length}, Status: ${analysis.detectedStatus ?? '-'}`
          );
        } else {
          urlCache.set(url, {
            reachable: false,
            httpStatus: res.status,
            error: res.error || `HTTP ${res.status}`,
            foundDates2027: [],
            detectedStatus: null,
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
    const pageChanged =
      Boolean(prev?.contentHash) &&
      Boolean(info?.contentHash) &&
      prev.contentHash !== info.contentHash;

    if (pageChanged) changedCount++;

    results[t.id] = {
      url: t.url,
      reachable: info.reachable,
      httpStatus: info.httpStatus,
      foundDates2027: info.foundDates2027,
      detectedStatus: info.detectedStatus,
      spotsHint: info.spotsHint,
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
