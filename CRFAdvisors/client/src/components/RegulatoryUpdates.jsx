import { ArrowUpRight } from 'lucide-react'
import news from '../data/regNews.json'

// Fixed locale + UTC so server-rendered and hydrated text always match.
const fmt = (iso) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  })

/**
 * Recent credit-related headlines from bank regulators, refreshed at build
 * time by scripts/fetch-news.mjs. Renders nothing if there are no items.
 */
export default function RegulatoryUpdates() {
  if (!news.items.length) return null
  return (
    <section className="section section--off-white reg-news" aria-labelledby="reg-news-heading">
      <div className="container">
        <div className="reg-news__header">
          <div>
            <p className="eyebrow">Regulatory Updates</p>
            <h2 id="reg-news-heading">What Regulators Are Saying</h2>
          </div>
          <p className="reg-news__meta">
            Recent credit and supervision news from the Federal Reserve, OCC, and
            FDIC. Updated {fmt(news.updated)}.
          </p>
        </div>
        <ul className="reg-news__list">
          {news.items.map(({ source, title, url, date }) => (
            <li key={url} className="reg-news__item">
              <a href={url} target="_blank" rel="noopener noreferrer" className="reg-news__link">
                <span className="reg-news__top">
                  <span className="reg-news__source">{source}</span>
                  <time dateTime={date}>{fmt(date)}</time>
                </span>
                <span className="reg-news__title">{title}</span>
                <span className="reg-news__cta">
                  Read on {source === 'Federal Reserve' ? 'federalreserve.gov' : source === 'OCC' ? 'occ.gov' : 'FDIC'}
                  <ArrowUpRight size={14} aria-hidden="true" />
                  <span className="visually-hidden"> (opens in a new tab)</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
