// Responsive hero/banner photos. Each photo ships as AVIF + WebP at 800px and
// 1600px wide (src/assets/<name>.{avif,webp} = 1600w, <name>-800.* = 800w),
// so phones download the small file and desktops the large one.
const files = import.meta.glob('../assets/{page,svc}-*.{avif,webp}', {
  eager: true,
  import: 'default',
})

const url = (file) => {
  const u = files[`../assets/${file}`]
  if (!u) throw new Error(`photos.js: missing ${file}`)
  return u
}

/** { webp, avifSrcset, webpSrcset } for a photo base name, e.g. 'svc-cecl'. */
export function photo(name) {
  return {
    webp: url(`${name}.webp`),
    avifSrcset: `${url(`${name}-800.avif`)} 800w, ${url(`${name}.avif`)} 1600w`,
    webpSrcset: `${url(`${name}-800.webp`)} 800w, ${url(`${name}.webp`)} 1600w`,
  }
}

// `sizes` for each hero layout — the preload in <head> must use the same value.
export const HERO_SIZES = {
  full: '100vw', // PageHero: photo spans the viewport
  split: '(max-width: 1024px) 100vw, 60vw', // homepage + service-page split heroes
}
