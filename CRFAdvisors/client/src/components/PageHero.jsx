import { Link } from 'react-router-dom'
import { HERO_SIZES } from '../data/photos'

/**
 * Interior-page hero: blue gradient by default, or a dark photo with a navy
 * overlay when `photo` (from data/photos.js) is provided. Breadcrumb + white Playfair H1.
 * Pass `parent={{ label, to }}` for an intermediate breadcrumb crumb.
 */
export default function PageHero({ title, breadcrumb, subtext, parent, photo, imageAlt, focus }) {
  return (
    <section className={`page-hero${photo ? ' page-hero--photo' : ''}`}>
      {photo && (
        <>
          <picture>
            <source srcSet={photo.avifSrcset} sizes={HERO_SIZES.full} type="image/avif" />
            <source srcSet={photo.webpSrcset} sizes={HERO_SIZES.full} type="image/webp" />
            <img
              className="page-hero__photo"
              style={focus ? { objectPosition: focus } : undefined}
              src={photo.webp}
              width={photo.width}
              height={photo.height}
              alt={imageAlt || ''}
              aria-hidden={!imageAlt}
              fetchPriority="high"
              loading="eager"
              decoding="async"
            />
          </picture>
          <div className="page-hero__overlay" aria-hidden="true" />
        </>
      )}
      <div className="container page-hero__content">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span className="breadcrumb__sep">/</span>
          {parent && (
            <>
              <Link to={parent.to}>{parent.label}</Link>
              <span className="breadcrumb__sep">/</span>
            </>
          )}
          <span className="breadcrumb__current">{breadcrumb}</span>
        </nav>
        <h1>{title}</h1>
        {subtext && <p className="page-hero__sub">{subtext}</p>}
      </div>
    </section>
  )
}
