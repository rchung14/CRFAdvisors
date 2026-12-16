// Build-time step: pulls recent headlines from bank regulators' official RSS
// feeds, keeps the ones relevant to credit risk, and writes them to
// src/data/regNews.json for the homepage "Regulatory Updates" section.
//
// Runs before `vite build`. If a feed is down, the previous JSON (committed
// to git) is kept for that source, so a bad day upstream never breaks a deploy.
// Only headline, date, and link are used; all sources are U.S. government
// agencies (public domain).

import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const OUT = path.join(root, 'src/data/regNews.json')
const MAX_ITEMS = 6
const MAX_AGE_DAYS = 90

const FEEDS = [
  { source: 'Federal Reserve', url: 'https://www.federalreserve.gov/feeds/press_bcreg.xml' },
  { source: 'OCC', url: 'https://www.occ.gov/rss/occ_bulletins.xml' },
  { source: 'OCC', url: 'https://www.occ.gov/rss/occ_news.xml' },
  // FDIC's own site blocks automated requests; this is its official
  // GovDelivery news feed (same press releases).
  { source: 'FDIC', url: 'https://public.govdelivery.com/topics/USFDIC_26/feed.rss' },
]

// A headline must mention one of these to be shown.
const KEYWORDS = [
  'credit', 'loan', 'lending', 'cecl', 'allowance', 'capital', 'stress',
  'appraisal', 'camels', 'community bank', 'supervis', 'examination',
  'risk management', 'real estate', 'cre', 'interagency', 'call report',
]
// …and none of these (routine notices with little value to readers).
const EXCLUDE = ['sunshine act', 'board of directors meeting', 'enforcement orders', 'stablecoin']

const decode = (s) =>
  s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;|&#39;/g, "'")
    .trim()

const tag = (xml, name) => {
  const m = xml.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`))
  return m ? decode(m[1]) : ''
}

function parse(xml, source) {
  return [...xml.matchAll(/<item[\s>][\s\S]*?<\/item>/g)].map(([item]) => ({
    source,
    title: tag(item, 'title').replace(/^Press Release:\s*/i, ''),
    url: tag(item, 'link'),
    date: new Date(tag(item, 'pubDate') || tag(item, 'dc:date')).toISOString().slice(0, 10),
  }))
}

const relevant = ({ title }) => {
  const t = ` ${title.toLowerCase()} `
  return KEYWORDS.some((k) => (k === 'cre' ? / cre[ ,.:]/.test(t) : t.includes(k))) &&
    !EXCLUDE.some((k) => t.includes(k))
}

const previous = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : { items: [] }
const items = []
for (const { source, url } of FEEDS) {
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; site-build)' },
      signal: AbortSignal.timeout(15000),
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    items.push(...parse(await res.text(), source))
  } catch (err) {
    process.stdout.write(`fetch-news: ${source} failed (${err.message}); keeping previous items\n`)
    items.push(...previous.items.filter((i) => i.source === source))
  }
}

const cutoff = new Date(Date.now() - MAX_AGE_DAYS * 864e5).toISOString().slice(0, 10)
const seen = new Set()
const picked = items
  .filter((i) => i.title && /^https:\/\//.test(i.url) && i.date >= cutoff && relevant(i))
  .filter((i) => !seen.has(i.title.toLowerCase()) && seen.add(i.title.toLowerCase()))
  .sort((a, b) => b.date.localeCompare(a.date))
  .slice(0, MAX_ITEMS)

if (picked.length === 0 && previous.items.length) {
  process.stdout.write('fetch-news: nothing usable fetched; keeping previous file\n')
} else {
  fs.writeFileSync(OUT, JSON.stringify({ updated: new Date().toISOString().slice(0, 10), items: picked }, null, 2) + '\n')
  process.stdout.write(`fetch-news: ${picked.length} headlines\n`)
}
