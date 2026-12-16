import { Link } from 'react-router-dom'

/**
 * Service card: shows only the service name at rest; on hover (or keyboard
 * focus) the name layer fades out and the summary + link layer slides in.
 * Both layers share one grid cell, so the card is always sized for the full
 * content and the grid never shifts. Touch devices (no hover) always show the
 * full layer — see .service-card rules in Home.css.
 */
export default function ServiceCard({ slug, name, summary }) {
  return (
    <article className="card service-card">
      <div className="service-card__front" aria-hidden="true">
        <span className="service-card__name">{name}</span>
      </div>
      <div className="service-card__back">
        <h3>{name}</h3>
        <p>{summary}</p>
        <Link className="text-link" to={`/consulting-services/${slug}`}>
          Learn more &rarr;
        </Link>
      </div>
    </article>
  )
}
