// Build-time prerender: renders every route to static HTML with full content,
// per-page meta tags, canonical URLs, and JSON-LD baked in, so crawlers index
// complete pages without executing JavaScript.
//
// Runs after `vite build` (client) and `vite build --ssr` (server bundle):
//   vite build && vite build --ssr src/entry-server.jsx --outDir dist-ssr && node scripts/prerender.mjs

import fs from 'node:fs'
import { execFileSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

const escapeHtml = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

// Single LCP image preload per page, swapped into the <!--HERO_IMAGE_PRELOAD-->
// marker near the top of <head> (see index.html) — the prerendered
// <img>/<picture> markup sits too deep in <body> for the preload scanner to
// find it early on its own (see routesMeta.js heroImage comment), and
// appending it at the end of <head> would put it after the ~25 KiB inlined
// stylesheet, again too late for early discovery.
function heroPreloadTag({ heroImage }) {
  // Same srcset + sizes as the <picture> AVIF <source>, so the browser
  // preloads exactly the file it will render (800w on phones, 1600w desktop).
  return heroImage
    ? `<link rel="preload" as="image" type="image/avif" imagesrcset="${heroImage.avifSrcset}" imagesizes="${heroImage.sizes}" fetchpriority="high" />`
    : ''
}

function headTags({ path: routePath, title, description, schemas }) {
  const url = `${SITE_URL}${routePath === '/' ? '' : routePath}`
  const tags = [
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:site_name" content="CRF Advisors, Inc." />`,
    `<meta property="og:locale" content="en_US" />`,
    `<meta property="og:image" content="${SITE_URL}/og-card.png" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="638" />`,
    `<meta property="og:image:alt" content="CRF Advisors, Inc. — independent loan review and credit risk management" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
    `<meta name="robots" content="index, follow, max-image-preview:large" />`,
    // data-seo-jsonld lets the runtime Seo component replace these on
    // client-side navigation without duplicating schemas.
    ...schemas.map(
      (schema) =>
        `<script type="application/ld+json" data-seo-jsonld>${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>`
    ),
  ]
  return `    ${tags.join('\n    ')}\n  `
}

// No canonical/og:url (there's no single "real" URL for an error page — same
// call Seo.jsx makes at runtime) and robots is noindex, matching the
// noindex prop NotFound.jsx passes to the runtime Seo component.
function notFoundHeadTags({ title, description }) {
  const tags = [
    `<meta name="robots" content="noindex, follow" />`,
    `<meta property="og:title" content="${escapeHtml(title)}" />`,
    `<meta property="og:description" content="${escapeHtml(description)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="CRF Advisors, Inc." />`,
    `<meta property="og:locale" content="en_US" />`,
    `<meta property="og:image" content="${SITE_URL}/og-card.png" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="638" />`,
    `<meta property="og:image:alt" content="CRF Advisors, Inc. — independent loan review and credit risk management" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(description)}" />`,
  ]
  return `    ${tags.join('\n    ')}\n  `
}

// SITE_URL comes from src/config.js via the SSR bundle — single source of
// truth for the canonical domain across runtime and prerender.
const { render, ROUTES_META, SITE_URL } = await import(path.join(root, 'dist-ssr/entry-server.js'))
let template = fs.readFileSync(path.join(root, 'dist/index.html'), 'utf-8')

// Per-route modulepreload hints: pages are lazy (route-level code splitting),
// so without a hint the page chunk is only discovered after the entry script
// executes. Preloading it (and its imports) removes that request-chain hop.
const manifest = JSON.parse(
  fs.readFileSync(path.join(root, 'dist/.vite/manifest.json'), 'utf-8')
)

const PAGE_SRC = {
  '/': 'src/pages/Home.jsx',
  '/consulting-services': 'src/pages/ConsultingServices.jsx',
  '/clients': 'src/pages/Clients.jsx',
  '/about': 'src/pages/About.jsx',
  '/contact': 'src/pages/Contact.jsx',
  '/privacy': 'src/pages/Privacy.jsx',
  '/terms': 'src/pages/Terms.jsx',
  '/accessibility': 'src/pages/Accessibility.jsx',
  '/404': 'src/pages/NotFound.jsx',
}

function chunkFiles(key, seen = new Set()) {
  const chunk = manifest[key]
  if (!chunk || seen.has(chunk.file)) return seen
  seen.add(chunk.file)
  for (const dep of chunk.imports || []) chunkFiles(dep, seen)
  return seen
}

// Files already loaded by the entry <script>/<link modulepreload> tags in the
// template — no need to hint them again.
const entryFiles = chunkFiles('index.html')

function preloadTags(routePath) {
  const key = routePath.startsWith('/consulting-services/')
    ? 'src/pages/ServicePage.jsx'
    : PAGE_SRC[routePath]
  if (!key || !manifest[key]) throw new Error(`No manifest chunk for ${routePath}`)
  return [...chunkFiles(key)]
    .filter((f) => !entryFiles.has(f))
    .map((f) => `<link rel="modulepreload" crossorigin href="/${f}" />`)
}

// Inline the (single, cssCodeSplit: false) stylesheet so the first paint
// doesn't block on a CSS request. The ~5 KiB gzipped cost per HTML page buys
// the render-blocking request away entirely.
const cssLink = template.match(/<link rel="stylesheet"[^>]*href="\/(assets\/[^"]+\.css)"[^>]*>/)
if (!cssLink) throw new Error('Stylesheet link not found in dist/index.html')
const css = fs.readFileSync(path.join(root, 'dist', cssLink[1]), 'utf-8')
template = template.replace(cssLink[0], `<style>${css}</style>`)

// Real 404 page: rendered once via the client router's wildcard route (see
// App.jsx's path="*" -> NotFound), with the full nav/footer shell and a
// noindex meta tag baked into the static HTML. Vercel auto-serves dist/404.html
// (real 404 status) for any request that doesn't match a route, a redirect,
// or a rewrite — see vercel.json.
const NOT_FOUND_META = {
  title: 'Page Not Found | CRF Advisors',
  description: 'The page you are looking for does not exist.',
}
const notFoundAppHtml = await render('/404')
const html404 = template
  .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(NOT_FOUND_META.title)}</title>`)
  .replace(
    /(<meta\s+name="description"\s+content=")[^"]*(")/,
    `$1${escapeHtml(NOT_FOUND_META.description)}$2`
  )
  .replace('<!--HERO_IMAGE_PRELOAD-->', '')
  .replace(
    '</head>',
    `${notFoundHeadTags(NOT_FOUND_META)}${preloadTags('/404').join('\n    ')}\n  </head>`
  )
  .replace('<div id="root"></div>', `<div id="root">${notFoundAppHtml}</div>`)
fs.writeFileSync(path.join(root, 'dist/404.html'), html404)
process.stdout.write('prerendered /404 (dist/404.html)\n')

for (const meta of Object.values(ROUTES_META)) {
  const appHtml = await render(meta.path)
  const html = template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(meta.title)}</title>`)
    .replace(
      /(<meta\s+name="description"\s+content=")[^"]*(")/,
      `$1${escapeHtml(meta.description)}$2`
    )
    .replace('<!--HERO_IMAGE_PRELOAD-->', heroPreloadTag(meta))
    .replace('</head>', `${headTags(meta)}${preloadTags(meta.path).join('\n    ')}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`)

  const outDir = meta.path === '/' ? path.join(root, 'dist') : path.join(root, `dist${meta.path}`)
  fs.mkdirSync(outDir, { recursive: true })
  fs.writeFileSync(path.join(outDir, 'index.html'), html)
  process.stdout.write(`prerendered ${meta.path}\n`)
}

// ---------- sitemap.xml ----------
// Generated from the routes on every build so it can never list a deleted
// page. lastmod = date of the last git commit touching the files a page is
// built from (falls back to today if git history is unavailable).
const SERVICE_SRC = [
  'src/pages/ServicePage.jsx',
  'src/components/ServiceHero.jsx',
  'src/data/servicePages.js',
  'src/data/servicePagesMeta.js',
  'src/styles/ServicePage.css',
]
const SITEMAP_SOURCES = {
  '/': ['src/pages/Home.jsx', 'src/styles/Home.css', 'src/data/services.js'],
  '/consulting-services': ['src/pages/ConsultingServices.jsx', 'src/styles/Services.css', 'src/data/services.js'],
  '/clients': ['src/pages/Clients.jsx', 'src/data/clients.js'],
  '/about': ['src/pages/About.jsx', 'src/data/team.js'],
  '/contact': ['src/pages/Contact.jsx'],
}
const today = new Date().toISOString().slice(0, 10)
function lastmod(files) {
  try {
    const out = execFileSync('git', ['log', '-1', '--format=%cs', '--', ...files], { cwd: root })
      .toString()
      .trim()
    return out || today
  } catch {
    return today
  }
}
const sitemapRoutes = Object.values(ROUTES_META)
  .map((m) => m.path)
  .filter((p) => SITEMAP_SOURCES[p] || p.startsWith('/consulting-services/'))
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapRoutes
  .map((p) => {
    const files = SITEMAP_SOURCES[p] || SERVICE_SRC
    return `  <url>\n    <loc>${SITE_URL}${p === '/' ? '/' : p}</loc>\n    <lastmod>${lastmod(files)}</lastmod>\n  </url>`
  })
  .join('\n')}
</urlset>
`
fs.writeFileSync(path.join(root, 'dist/sitemap.xml'), sitemap)
process.stdout.write(`sitemap.xml: ${sitemapRoutes.length} URLs\n`)

fs.rmSync(path.join(root, 'dist-ssr'), { recursive: true, force: true })
fs.rmSync(path.join(root, 'dist/.vite'), { recursive: true, force: true })
