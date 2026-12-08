/**
 * Vercel Serverless Function: POST /api/verify-tournament
 *
 * Prüft automatisch, ob ein über „Turnier melden“ eingereichtes Turnier
 * wirklich auf der angegebenen Vereins- oder Verbandsseite existiert,
 * erkennt relevante Eckdaten (Termine, Belag, Kategorie, Startgeld, E-Mail)
 * und berechnet einen transparenten Echtheits-Score (0–100).
 */

const REQUEST_TIMEOUT_MS = 8500;

function isSafePublicUrl(rawUrl) {
  try {
    const parsed = new URL(String(rawUrl || '').trim());
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '0.0.0.0' ||
      host === '::1' ||
      host.endsWith('.local') ||
      host.endsWith('.internal') ||
      /^10\./.test(host) ||
      /^192\.168\./.test(host) ||
      /^169\.254\./.test(host) ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function stripHtml(html) {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const pageTitle = titleMatch
    ? titleMatch[1].replace(/\s+/g, ' ').trim().slice(0, 140)
    : null;

  const text = html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&auml;/gi, 'ä')
    .replace(/&ouml;/gi, 'ö')
    .replace(/&uuml;/gi, 'ü')
    .replace(/&szlig;/gi, 'ß')
    .replace(/\s+/g, ' ')
    .trim();

  return { pageTitle, text };
}

function extractIsoDates(text) {
  const matches =
    text.match(/\b(0?[1-9]|[12]\d|3[01])\.(0?[1-9]|1[0-2])\.(202[6-8])\b/g) || [];
  const isoSet = new Set();
  for (const raw of matches) {
    const [d, m, y] = raw.split('.');
    isoSet.add(`${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`);
  }
  return Array.from(isoSet).sort().slice(0, 6);
}

function analyzeContent(html, input) {
  const { pageTitle, text } = stripHtml(html);
  const lower = text.toLowerCase();
  const reasons = [];
  const warnings = [];

  let score = 35;
  reasons.push('Offizielle Website ist erreichbar (HTTP 200)');

  const hasVolleyball =
    /(volleyball|beachvolleyball|volley|bagger|pritschen|sams|dvv|tvv|ssvb|wvv|bvv|nwvv|hvv|shvv|vmv)/i.test(
      lower
    );
  const hasTournament =
    /(turnier|cup|open|meisterschaft|ausschreibung|startgeld|anmeldung|spielplan|mannschaft|teams)/i.test(
      lower
    );

  if (hasVolleyball) {
    score += 25;
    reasons.push('Volleyball-Bezug auf der Seite eindeutig erkannt');
  } else {
    warnings.push('Kein eindeutiger Volleyball-Begriff auf der Seite gefunden');
  }

  if (hasTournament) {
    score += 15;
    reasons.push('Turnier-/Anmelde-Hinweise auf der Seite erkannt');
  } else {
    warnings.push('Keine typischen Turnier- oder Anmelde-Begriffe erkannt');
  }

  const cityToken = String(input.city || '')
    .trim()
    .toLowerCase()
    .split(/[\s/]+/)[0];
  if (cityToken && cityToken.length >= 3 && lower.includes(cityToken)) {
    score += 15;
    reasons.push(`Austragungsort „${input.city}“ auf der Seite bestätigt`);
  }

  const orgWords = String(input.organizer || '')
    .toLowerCase()
    .split(/[\s,.\-/]+/)
    .filter((w) => w.length >= 4 && !['verein', 'volleyball', 'sport'].includes(w));
  const titleWords = String(input.title || '')
    .toLowerCase()
    .split(/[\s,.\-/„“"]+/)
    .filter(
      (w) =>
        w.length >= 4 && !['volleyball', 'turnier', 'mixed', 'halle', 'beach'].includes(w)
    );

  const matchedKeyword = [...titleWords, ...orgWords].find((w) => lower.includes(w));
  if (matchedKeyword) {
    score += 10;
    reasons.push(`Turnier-/Vereinsbegriff „${matchedKeyword}“ auf der Seite gefunden`);
  }

  const foundDates = extractIsoDates(text);
  if (input.date && foundDates.includes(input.date)) {
    score = Math.min(100, score + 10);
    reasons.push(`Genaues Datum (${input.date}) auf der Seite bestätigt`);
  }

  let detectedSurface = null;
  if (/(indoor[\s-]*beach|traglufthalle|beachhalle|hallensand)/i.test(lower)) {
    detectedSurface = 'beach-indoor';
  } else if (
    /(beachvolleyball|beach[\s-]*cup|beach[\s-]*tour|sandplatz|beachfeld)/i.test(lower)
  ) {
    detectedSurface = 'beach-outdoor';
  } else if (/(rasenturnier|rasenvolleyball|rasenfeld|wiesenturnier|freiluft)/i.test(lower)) {
    detectedSurface = 'rasen';
  } else if (/(sporthalle|hallenturnier|hallenvolleyball|dreifelderhalle)/i.test(lower)) {
    detectedSurface = 'halle';
  }

  let detectedCategory = null;
  if (/\bmixed\b|\bmix\b/i.test(lower)) {
    detectedCategory = 'mixed';
  } else if (/\b(u1[2-9]|u20|jugend|nachwuchs|junior)\b/i.test(lower)) {
    detectedCategory = 'jugend';
  } else if (/\b(senioren|ü3[0-9]|ü4[0-9]|ü5[0-9])\b/i.test(lower)) {
    detectedCategory = 'senioren';
  } else if (/\bdamen\b|\bfrauen\b/i.test(lower)) {
    detectedCategory = 'damen';
  } else if (/\bherren\b|\bmänner\b/i.test(lower)) {
    detectedCategory = 'herren';
  }

  let detectedFeeEuro = null;
  const feeMatch = text.match(
    /(?:startgeld|startgeb[üu]hr|meldegeb[üu]hr|teilnahmegeb[üu]hr)[^0-9]{0,25}(\d{1,3})(?:[.,]\d{2})?\s*(?:€|eur)/i
  );
  if (feeMatch) {
    detectedFeeEuro = Number(feeMatch[1]);
  }

  const emailMatch = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  const contactEmail = emailMatch ? emailMatch[0] : null;

  let detectedStatus = null;
  if (/(ausgebucht|keine\s+pl[aä]tze\s+mehr|meldeschluss\s+erreicht)/i.test(lower)) {
    detectedStatus = 'full';
  } else if (/(warteliste|nachr[uü]cker)/i.test(lower)) {
    detectedStatus = 'waitlist';
  } else if (/(wenige\s+pl[aä]tze|restpl[aä]tze)/i.test(lower)) {
    detectedStatus = 'few_spots';
  } else if (/(anmeldung\s+offen|jetzt\s+anmelden|freie\s+pl[aä]tze)/i.test(lower)) {
    detectedStatus = 'open';
  }

  const cappedScore = Math.min(100, score);
  const autoApproved = hasVolleyball && cappedScore >= 65;

  if (!autoApproved) {
    warnings.push(
      'Für die automatische Sofort-Freischaltung fehlte ein eindeutiger Nachweis – das Turnier wird zur kurzen Prüfung im Admin-Bereich gespeichert.'
    );
  }

  return {
    score: cappedScore,
    autoApproved,
    reasons,
    warnings,
    extracted: {
      pageTitle,
      foundDates,
      detectedSurface,
      detectedCategory,
      detectedFeeEuro,
      contactEmail,
      detectedStatus,
    },
  };
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? JSON.parse(raw) : {};
}

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.end(JSON.stringify({ ok: false, error: 'Method not allowed' }));
    return;
  }

  let body = {};
  try {
    body = await readJsonBody(req);
  } catch {
    res.statusCode = 400;
    res.end(JSON.stringify({ ok: false, error: 'Ungültige Anfrage' }));
    return;
  }

  const parsedUrl = body.url ? isSafePublicUrl(body.url) : null;
  if (!parsedUrl) {
    res.statusCode = 200;
    res.end(
      JSON.stringify({
        ok: true,
        reachable: false,
        httpStatus: 0,
        score: 0,
        autoApproved: false,
        reasons: [],
        warnings: [
          'Bitte gib eine gültige öffentliche URL (https://...) zur Vereinsseite oder Ausschreibung an.',
        ],
        extracted: {
          pageTitle: null,
          foundDates: [],
          detectedSurface: null,
          detectedCategory: null,
          detectedFeeEuro: null,
          contactEmail: null,
          detectedStatus: null,
        },
      })
    );
    return;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(parsedUrl.toString(), {
      signal: controller.signal,
      redirect: 'follow',
      headers: {
        'User-Agent': 'VolleyRadarVerifier/1.0 (+https://volley-radar.vercel.app)',
        Accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'de-DE,de;q=0.9',
      },
    });

    if (!response.ok) {
      res.statusCode = 200;
      res.end(
        JSON.stringify({
          ok: true,
          reachable: false,
          httpStatus: response.status,
          score: 0,
          autoApproved: false,
          reasons: [],
          warnings: [
            `Die angegebene Website antwortete mit HTTP ${response.status} und konnte nicht automatisch geprüft werden. Das Turnier wird zur manuellen Freigabe vorgemerkt.`,
          ],
          extracted: {
            pageTitle: null,
            foundDates: [],
            detectedSurface: null,
            detectedCategory: null,
            detectedFeeEuro: null,
            contactEmail: null,
            detectedStatus: null,
          },
        })
      );
      return;
    }

    const html = (await response.text()).slice(0, 250000);
    const analysis = analyzeContent(html, body);

    res.statusCode = 200;
    res.end(
      JSON.stringify({
        ok: true,
        reachable: true,
        httpStatus: response.status,
        ...analysis,
      })
    );
  } catch {
    res.statusCode = 200;
    res.end(
      JSON.stringify({
        ok: true,
        reachable: false,
        httpStatus: 0,
        score: 0,
        autoApproved: false,
        reasons: [],
        warnings: [
          'Die Website war innerhalb des Zeitlimits nicht erreichbar (oder blockiert automatische Prüfungen). Das Turnier wird zur manuellen Freigabe vorgemerkt.',
        ],
        extracted: {
          pageTitle: null,
          foundDates: [],
          detectedSurface: null,
          detectedCategory: null,
          detectedFeeEuro: null,
          contactEmail: null,
          detectedStatus: null,
        },
      })
    );
  } finally {
    clearTimeout(timer);
  }
}
