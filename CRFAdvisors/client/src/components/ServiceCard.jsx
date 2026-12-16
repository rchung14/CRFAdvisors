import { Link } from 'react-router-dom'
import cardLoanReview from '../assets/card-loan-review.webp'
import cardDueDiligence from '../assets/card-due-diligence.webp'
import cardStressTesting from '../assets/card-stress-testing.webp'
import cardAclReview from '../assets/card-acl-review.webp'
import cardCecl from '../assets/card-cecl.webp'
import cardTraining from '../assets/card-training.webp'

// Small (640px) versions of each service page's banner, shown tinted behind
// the card text on hover.
const CARD_PHOTOS = {
  'loan-review': cardLoanReview,
  'due-diligence': cardDueDiligence,
  'stress-testing': cardStressTesting,
  'cecl-acl-review': cardAclReview,
  cecl: cardCecl,
  training: cardTraining,
}

/**
 * Service card. On hover-capable screens it shows only the service name at
 * rest; on hover (or keyboard focus) a navy-tinted photo fades in and the
 * summary + link slide up. Touch screens always show the full card.
 * Front and back layers share one grid cell, so the card is always sized for
 * the full content and the grid never shifts. Styles: .service-card in Home.css.
 */
export default function ServiceCard({ slug, name, summary }) {
  const photo = CARD_PHOTOS[slug]
  return (
    <article className="card service-card">
      {photo && (
        <div className="service-card__bg" aria-hidden="true">
          <img src={photo} alt="" loading="lazy" decoding="async" width="640" height="427" />
        </div>
      )}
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
