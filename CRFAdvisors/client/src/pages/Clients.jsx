import { Link } from 'react-router-dom'
import Seo from '../components/Seo'
import { ROUTES_META } from '../seo/routesMeta'
import PageHero from '../components/PageHero'
import CTABanner from '../components/CTABanner'
import { CLIENT_GROUPS, CLIENT_COUNT } from '../data/clients'
import { COMBINED_YEARS } from '../data/stats'
// import { ENGAGEMENTS } from '../data/engagements' // re-enable with the engagement summaries section below
import { photo } from '../data/photos'
import '../styles/Clients.css'

export default function Clients() {
  return (
    <main id="main" tabIndex={-1} className="page">
      <Seo {...ROUTES_META['/clients']} />

      <PageHero
        title="Current and Previous Clients"
        breadcrumb="Clients"
        subtext={`Independent credit review for community banks, savings institutions, and credit unions, backed by ${COMBINED_YEARS} years of combined banking experience.`}
        photo={photo('page-clients')}
        focus="center 32%"
        imageAlt="Advisory meeting between a CRF Advisors consultant and a client institution"
      />

      <section className="section">
        <div className="container">
          <h2>{CLIENT_COUNT} Institutions Across the Tri-State Area and Beyond</h2>
          <p className="section-sub">
            Banks, savings institutions, credit unions, and financial services
            companies that rely on CRF Advisors for{' '}
            <Link to="/consulting-services/loan-review">independent loan review</Link>,{' '}
            <Link to="/consulting-services/due-diligence">credit review and due diligence</Link>,
            and <Link to="/consulting-services/stress-testing">loan portfolio review and stress testing</Link>.
          </p>

          {CLIENT_GROUPS.map(({ label, abbr, blurb, clients }) => (
            <div key={abbr} className="client-group">
              <h3 className="client-group__label">
                {label}
                <span className="client-group__count">{clients.length}</span>
              </h3>
              <p className="client-group__blurb">{blurb}</p>
              <ul className="client-grid">
                {clients.map(({ name, city }) => (
                  <li key={name} className="card client-card">
                    <span className="client-card__name">{name}</span>
                    <span className="client-card__city">{city}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <p className="clients-references">References available upon request.</p>
        </div>
      </section>

      {/*
        PLACEHOLDER SECTION: CRF to replace with real anonymized engagement
        summaries. No real client names — keep anonymized (size + state + service).
        Content is driven by src/data/engagements.js — edit that one file.
        TODO: add Review/CaseStudy JSON-LD in routesMeta.js once real content exists.
      */}
      {/* Hidden 2026-07-13 pending real anonymized content — uncomment this
          section (and the ENGAGEMENTS import above) to restore it.

      <section className="section section--off-white">
        <div className="container">
          <h2>Anonymized Engagement Summaries</h2>
          <p className="section-sub">
            Placeholder examples of the credit risk engagements CRF Advisors
            performs. Each is kept anonymized by institution size, state, and
            service.
          </p>
          <p className="engagement-placeholder-note" role="note">
            ⚠ Placeholder content — to be replaced by CRF with real anonymized
            engagement summaries.
          </p>
          <ul className="engagement-grid">
            {ENGAGEMENTS.map(({ tag, headline, summary }) => (
              <li key={headline} className="card engagement-card">
                <span className="engagement-card__tag">{tag}</span>
                <h3 className="engagement-card__headline">{headline}</h3>
                <p className="engagement-card__summary">{summary}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
      */}

      <CTABanner
        heading="Join our client roster."
        subtext="Start with a consultation about your loan portfolio and credit oversight needs."
        buttonLabel="Start a Conversation"
      />
    </main>
  )
}
