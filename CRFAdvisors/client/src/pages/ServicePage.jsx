import { useEffect, useState } from 'react'
import { useParams, Navigate, Link } from 'react-router-dom'
import { Check, Phone, Mail } from 'lucide-react'
import Seo from '../components/Seo'
import { ROUTES_META } from '../seo/routesMeta'
import ServiceHero from '../components/ServiceHero'
import ServiceCard from '../components/ServiceCard'
import Button from '../components/Button'
import CTABanner from '../components/CTABanner'
import FaqAccordion from '../components/FaqAccordion'
import { SERVICE_PAGE_BY_SLUG, WHY_CRF, SERVICE_SOURCES } from '../data/servicePages'
import { SERVICES } from '../data/services'
import { CLIENT_COUNT } from '../data/clients'
import { CONTACT } from '../config'
import { photo } from '../data/photos'
import '../styles/ServicePage.css'

const slugify = (text) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

function SectionList({ items }) {
  return (
    <ul className="service-page__list">
      {items.map((item) => (
        <li key={typeof item === 'string' ? item : item.term} className="service-page__item">
          {typeof item === 'string' ? (
            item
          ) : (
            <>
              <strong>{item.term}.</strong> {item.desc}
            </>
          )}
        </li>
      ))}
    </ul>
  )
}

// Methodology steps, in order, each marked by a left rule.
function Timeline({ items }) {
  return (
    <ol className="timeline">
      {items.map((item) => {
        const term = typeof item === 'string' ? null : item.term
        const desc = typeof item === 'string' ? item : item.desc
        return (
          <li key={term || desc} className="timeline__step">
            {term && <h3 className="timeline__title">{term}</h3>}
            <p className="timeline__desc">{desc}</p>
          </li>
        )
      })}
    </ol>
  )
}

// "What You Receive" as a grid of deliverable cards.
function Deliverables({ items }) {
  return (
    <ul className="deliverable-cards">
      {items.map((item) => (
        <li key={item} className="deliverable-card">
          <span className="deliverable-card__icon" aria-hidden="true">
            <Check size={16} strokeWidth={2.5} />
          </span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  )
}

// Up to three related services: the ones the page's own copy links to first,
// then the rest in catalogue order.
function relatedServices(page) {
  const linked = page.related
    .filter((part) => typeof part !== 'string')
    .map((part) => part.to.replace('/consulting-services/', ''))
  const order = [...linked, ...SERVICES.map((s) => s.slug)]
  const seen = new Set([page.slug])
  const out = []
  for (const slug of order) {
    if (seen.has(slug)) continue
    seen.add(slug)
    const svc = SERVICES.find((s) => s.slug === slug)
    if (svc) out.push(svc)
    if (out.length === 3) break
  }
  return out
}

// Id of the section currently being read, for the sidebar's "On this page"
// highlight. Client-only (starts null, so server and client HTML match).
function useActiveSection(ids) {
  const [active, setActive] = useState(null)
  const key = ids.join('|')
  useEffect(() => {
    const els = key
      .split('|')
      .map((id) => document.getElementById(id))
      .filter(Boolean)
    if (!els.length || !('IntersectionObserver' in window)) return undefined
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting)
        if (visible.length) setActive(visible[0].target.id)
      },
      // A section counts as "current" while it crosses the upper third of the viewport.
      { rootMargin: '-20% 0px -65% 0px' }
    )
    els.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [key])
  return active
}

export default function ServicePage() {
  const { slug } = useParams()
  const page = SERVICE_PAGE_BY_SLUG[slug]
  const activeId = useActiveSection(
    page ? [...page.sections.map((s) => slugify(s.heading)), 'faq'] : []
  )

  // Unknown slug: send back to the services hub.
  if (!page) return <Navigate to="/consulting-services" replace />

  const sources = SERVICE_SOURCES[slug] || []
  const sections = page.sections.map((s) => ({ ...s, id: slugify(s.heading) }))
  const toc = [...sections.map(({ id, heading }) => ({ id, heading })), { id: 'faq', heading: 'FAQ' }]

  return (
    <main id="main" tabIndex={-1} className="page service-detail-page">
      <Seo {...ROUTES_META[`/consulting-services/${slug}`]} />

      <ServiceHero
        eyebrow={page.eyebrow}
        title={page.h1}
        subtext={page.metaDescription}
        breadcrumb={page.breadcrumb}
        photo={photo(page.photoName)}
        imageAlt={page.bannerAlt}
      />

      {/* Main content with sticky sidebar */}
      <section className="section service-body">
        <div className="container service-layout">
          <div className="service-main">
            <div className="service-intro">
              {page.intro.map((text) => (
                <p key={text.slice(0, 32)} className="service-page__lead">
                  {text}
                </p>
              ))}
            </div>

            {sections.map((section) => {
              const isDeliverables = section.heading === 'What You Receive'
              return (
                <section key={section.id} id={section.id} className="service-block">
                  <h2>{section.heading}</h2>
                  {section.paragraphs?.map((text) => (
                    <p key={text.slice(0, 32)} className="service-page__para">
                      {text}
                    </p>
                  ))}
                  {section.itemsLead && <p className="service-page__para">{section.itemsLead}</p>}
                  {section.items &&
                    (isDeliverables ? (
                      <Deliverables items={section.items} />
                    ) : section.ordered ? (
                      <Timeline items={section.items} />
                    ) : (
                      <SectionList items={section.items} />
                    ))}
                </section>
              )
            })}

            <section id="faq" className="service-block">
              <h2>{page.eyebrow} FAQ</h2>
              <FaqAccordion items={page.faqs} />
            </section>
          </div>

          <aside className="service-aside" aria-label="Page navigation and contact">
            <div className="service-aside__inner">
              <nav className="aside-card aside-toc" aria-label="On this page">
                <p className="aside-card__label">On this page</p>
                <ul>
                  {toc.map(({ id, heading }) => (
                    <li key={id}>
                      <a
                        href={`#${id}`}
                        className={activeId === id ? 'is-active' : undefined}
                        aria-current={activeId === id ? 'location' : undefined}
                      >
                        {heading}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>

              <div className="aside-card aside-contact">
                <p className="aside-contact__title">Talk to a senior credit professional</p>
                <p className="aside-contact__text">
                  Scope an engagement around your portfolio, timeline, and examination cycle.
                </p>
                <Button to="/contact" variant="white">
                  Contact Us
                </Button>
                <a className="aside-contact__line" href={CONTACT.phoneHref}>
                  <Phone size={14} aria-hidden="true" /> {CONTACT.phone}
                </a>
                <a className="aside-contact__line" href={`mailto:${CONTACT.email}`}>
                  <Mail size={14} aria-hidden="true" /> {CONTACT.email}
                </a>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* Navy stats band */}
      <section className="service-stats">
        <div className="container service-stats__inner">
          <p className="service-stats__lead">
            Senior-led credit review trusted by community banks, credit unions, and
            financial institutions since 2010.
          </p>
          <dl className="service-stats__list">
            <div>
              <dt>Institutions served</dt>
              <dd>{CLIENT_COUNT}+</dd>
            </div>
            <div>
              <dt>Portfolios reviewed</dt>
              <dd>$40M&ndash;$5B</dd>
            </div>
            <div>
              <dt>Years in banking</dt>
              <dd>25+</dd>
            </div>
          </dl>
        </div>
      </section>

      {/* How we work + Why CRF, side by side */}
      <section className="section section--off-white">
        <div className="container service-why">
          <div>
            <h2>How We Work</h2>
            <ul className="service-page__approach">
              {page.approach.map(({ term, desc }) => (
                <li key={term}>
                  <strong>{term}.</strong> {desc}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2>Why Institutions Choose CRF Advisors</h2>
            <ul className="service-page__approach">
              {WHY_CRF.map(({ term, desc }) => (
                <li key={term}>
                  <strong>{term}.</strong> {desc}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Related services as photo hover cards */}
      <section className="section">
        <div className="container">
          <p className="eyebrow">Related Services</p>
          <h2>Often Paired With This Engagement</h2>
          <div className="services-grid service-related">
            {relatedServices(page).map(({ id, slug: s, name, summary }) => (
              <ServiceCard key={id} slug={s} name={name} summary={summary} />
            ))}
          </div>
          <p className="service-page__related">
            {page.related.map((part, i) =>
              typeof part === 'string' ? (
                part
              ) : (
                <Link key={part.to + i} to={part.to}>
                  {part.label}
                </Link>
              )
            )}
          </p>
        </div>
      </section>

      {/* Authoritative / regulatory sources (editorial outbound citations) */}
      {sources.length > 0 && (
        <section className="section section--off-white service-sources">
          <div className="container">
            <h2>Regulatory &amp; Authoritative Sources</h2>
            <p className="service-page__para text-block">
              Primary regulatory and standard-setting references relevant to{' '}
              {page.eyebrow.toLowerCase()}. These link to the issuing
              authorities for current, authoritative guidance.
            </p>
            <ul className="service-page__sources">
              {sources.map(({ label, url }) => (
                <li key={label}>
                  <a href={url} target="_blank" rel="noopener noreferrer">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <CTABanner
        heading="Ready to discuss your portfolio?"
        subtext="Talk with a senior credit professional about scoping the right engagement for your institution."
        buttonLabel="Contact Us"
      />
    </main>
  )
}
