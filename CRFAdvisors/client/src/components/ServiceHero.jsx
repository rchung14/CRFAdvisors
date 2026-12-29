import { Link } from 'react-router-dom'
import Button from './Button'
import { HERO_SIZES } from '../data/photos'

/**
 * Service-page hero: navy copy panel with an angled edge over a full-color
 * photo (same language as the homepage hero, shorter). Stacks on narrow
 * screens. Styles: .service-hero in ServicePage.css.
 */
export default function ServiceHero({ eyebrow, title, subtext, breadcrumb, photo, imageAlt }) {
  return (
    <section className="service-hero">
      <picture className="service-hero__media">
        <source srcSet={photo.avifSrcset} sizes={HERO_SIZES.split} type="image/avif" />
        <source srcSet={photo.webpSrcset} sizes={HERO_SIZES.split} type="image/webp" />
        <img
          className="service-hero__photo"
          src={photo.webp}
          width={photo.width}
          height={photo.height}
          alt={imageAlt || ''}
          fetchPriority="high"
          loading="eager"
          decoding="async"
        />
      </picture>
      <div className="service-hero__panel" aria-hidden="true" />
      <div className="container service-hero__content">
        <div className="service-hero__copy">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span className="breadcrumb__sep">/</span>
            <Link to="/consulting-services">Consulting Services</Link>
            <span className="breadcrumb__sep">/</span>
            <span className="breadcrumb__current">{breadcrumb}</span>
          </nav>
          <p className="eyebrow eyebrow--light service-hero__eyebrow">{eyebrow}</p>
          <h1 className="service-hero__title">{title}</h1>
          {subtext && <p className="service-hero__sub">{subtext}</p>}
          <div className="service-hero__ctas">
            <Button to="/contact" variant="white">
              Schedule a Consultation
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
