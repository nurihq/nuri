import fs from 'fs';
import path from 'path';
import { LANGUAGES } from '../../vocab-tracker/languages.js';

// 1. Write compact i18n/languages.js for browser
const langsOut = 'window.NURI_LANGUAGES = ' + JSON.stringify(
  LANGUAGES.map(l => ({ c: l.code, n: l.name, nt: l.nativeName, f: l.flag }))
) + ';\n';
fs.writeFileSync('i18n/languages.js', langsOut, 'utf-8');

// 2. Collect all English UI strings from built HTML files + ENT_TIERS
const htmlFiles = ['index.html', 'studio/index.html', 'studio/portfolio/index.html', 'enterprise/index.html'];
const stringSet = new Set();

function clean(s) {
  return s.replace(/\s+/g, ' ').trim();
}

const SKIP = new Set([
  '', 'Nuri', 'ぬり', 'Nuri ぬり', '$1', '$1/month', '$1/mo', '$2,500', '$5,000', '$10,000',
  '$1.00', '$1.00 / mo', '→', '↗', '+', '×', '✓', '☀', '☾', '✨', '🎉', '▼', '…',
  '1', '2', '3', 'PWA', 'Firebase', 'monogenesis', 'Honey Boba', 'Hiragana',
  'Mao Bubble Tea', 'But First Cacao', 'Margaliti Collection', 'Katakana',
  'Promises to Creation', 'leidenfrostconsulting@gmail.com',
  '© 2026 Nuri. All rights reserved.', 'Jane Smith', 'jane@example.com', 'jane@company.com',
  'e.g. Acme Coffee Roasters', '🇺🇸', '🇬🇧', '🇬🇪', '🇪🇸', '🇺🇸 English', '🇬🇪 ქართული', '🇪🇸 Español'
]);

for (const file of htmlFiles) {
  let html = fs.readFileSync(file, 'utf-8');
  // Remove comments, script, style, head
  html = html.replace(/<head[\s\S]*?<\/head>/gi, '');
  html = html.replace(/<script[\s\S]*?<\/script>/gi, '');
  html = html.replace(/<style[\s\S]*?<\/style>/gi, '');
  html = html.replace(/<!--[\s\S]*?-->/g, '');

  // Placeholders
  for (const m of html.matchAll(/placeholder="([^"]+)"/g)) {
    const t = clean(m[1]);
    if (t && !SKIP.has(t)) stringSet.add(t);
  }
  // Text nodes between tags
  const stripped = html.replace(/<[^>]+>/g, '\n');
  for (const line of stripped.split('\n')) {
    const t = clean(line.replace(/&amp;/g, '&').replace(/&times;/g, '×').replace(/&nbsp;/g, ' '));
    if (t && t.length > 1 && !SKIP.has(t) && !/^[\d\s$.,·/*→↗←+×✓☀☾-]+$/.test(t)) {
      stringSet.add(t);
    }
  }
}

// Also add dynamic JS strings (ENT_TIERS + checkout modal dynamic strings + search placeholder)
const extraStrings = [
  'Search language...',
  'A secure, scalable, and extendable prototype built on clean foundations so your team can validate fast and keep building without a rewrite.',
  'Scoping call and architecture plan on day one',
  'Production-minded code: secure auth, clean data model, and extendable structure',
  'Deployed live to your cloud or staging environment',
  'Full source code ownership, setup docs, and walkthrough',
  'A custom Model Context Protocol server that connects AI assistants safely to your internal tools, databases, and workflows.',
  'Discovery and scoping of internal tools and data sources',
  'MCP server built and deployed on your infrastructure',
  'Authentication, permissions, and audit-friendly access controls',
  'Up to 5 internal tool or API integrations',
  'Documentation, team walkthrough, and 14 days of post-launch fixes',
  'A thorough review of your application code, cloud infrastructure, authentication, and permissions to surface and prioritize real risk.',
  'Codebase, dependency, and auth/authorization review',
  'Cloud infrastructure, IAM, secrets, and network configuration audit',
  'Prioritized findings report with severity and concrete remediation steps',
  'Executive and engineering readout call plus fix verification',
  'Request this deliverable →',
  'spots left',
  'of 30 spots left',
  '28 spots left',
  '28 of 30 spots left',
  '6 sites',
  '1 week',
  '2 weeks',
  '1 month',
  'Fixed quote',
  'Custom',
  '/month',
  'Working Prototype ($2,500 · 1 week)',
  'Internal MCP Server ($5,000 · 2 weeks)',
  'Security Audit ($10,000 · 1 month)',
  'Something custom'
];
for (const s of extraStrings) stringSet.add(s);

const keys = Array.from(stringSet);
fs.writeFileSync('i18n/en.json', JSON.stringify(Object.fromEntries(keys.map(k => [k, k])), null, 2));
console.log(`Extracted ${keys.length} unique English strings. Translating to ${LANGUAGES.length - 1} languages...`);

async function translateChunk(texts, tl) {
  const delim = '\n[[[SEP]]]\n';
  const joined = texts.join(delim);
  try {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${encodeURIComponent(tl)}&dt=t&q=${encodeURIComponent(joined)}`;
    const res = await fetch(url);
    const data = await res.json();
    if (data && data[0]) {
      const full = data[0].map(x => x[0]).join('');
      const parts = full.split(/\[\[\[\s*SEP\s*\]\]\]/i).map(x => x.trim());
      if (parts.length === texts.length) return parts;
    }
  } catch (e) {}
  // Fallback line-by-line
  const out = [];
  for (const t of texts) {
    try {
      const u = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${encodeURIComponent(tl)}&dt=t&q=${encodeURIComponent(t)}`;
      const r = await fetch(u);
      const d = await r.json();
      out.push(d && d[0] ? d[0].map(x => x[0]).join('').trim() : t);
    } catch (e) {
      out.push(t);
    }
  }
  return out;
}

async function translateLang(lang) {
  const code = lang.code;
  if (code === 'en') return;
  const outPath = path.join('i18n', `${code}.json`);
  if (fs.existsSync(outPath)) return;

  // Map Google Translate codes where needed
  let tl = code;
  if (code === 'zh') tl = 'zh-CN';
  if (code === 'he') tl = 'iw';
  if (code === 'no') tl = 'no';

  const result = {};
  const CHUNK = 25;
  for (let i = 0; i < keys.length; i += CHUNK) {
    const slice = keys.slice(i, i + CHUNK);
    const translated = await translateChunk(slice, tl);
    for (let j = 0; j < slice.length; j++) {
      result[slice[j]] = translated[j] || slice[j];
    }
  }
  fs.writeFileSync(outPath, JSON.stringify(result), 'utf-8');
}

const targets = LANGUAGES.filter(l => l.code !== 'en');
const CONCURRENCY = 12;
let done = 0;
for (let i = 0; i < targets.length; i += CONCURRENCY) {
  const batch = targets.slice(i, i + CONCURRENCY);
  await Promise.all(batch.map(async (lang) => {
    await translateLang(lang);
    done++;
  }));
  process.stdout.write(`\rTranslated ${done}/${targets.length} languages`);
}
console.log('\nAll translations complete!');
