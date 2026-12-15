import { Link } from 'react-router-dom'
import Seo from '../components/Seo'
import { ROUTES_META } from '../seo/routesMeta'
import Button from '../components/Button'
import CTABanner from '../components/CTABanner'
import { SERVICES, APPROACH, PROCESS_STEPS } from '../data/services'
import { CLIENT_GROUPS, CLIENT_COUNT } from '../data/clients'
import heroPhoto from '../assets/page-about.webp'
import heroPhotoAvif from '../assets/page-about.avif'
import tedPhoto from '../assets/ted.webp'
import '../styles/Home.css'

export default function Home() {
  // First 12 institutions (across states) for the homepage trust-bar pills.
  const featuredClients = CLIENT_GROUPS.flatMap((g) => g.clients).slice(0, 12)
  return (
    <main className="page">
      <Seo {...ROUTES_META['/']} />

      {/* Hero: navy copy panel (angled edge) over a full-color photo */}
      <section className="hero">
        <picture className="hero__media">
          <source srcSet={heroPhotoAvif} type="image/avif" />
          <img
            className="hero__photo"
            src={heroPhoto}
            width="1600"
            height="1061"
            fetchPriority="high"
            alt="Credit professionals meeting around a boardroom table"
          />
        </picture>
        <div className="hero__panel" aria-hidden="true" />
        <div className="hero__content container">
          <div className="hero__copy">
            <p className="eyebrow eyebrow--light">Independent Credit Risk Advisors</p>
            <h1 className="hero__title">
              Loan Review Your Board and Examiners Can Rely On
            </h1>
            <p className="hero__sub">
              Independent loan review, CECL, and credit risk management for banks,
              credit unions, and financial institutions across the Tri-State area
              and beyond.
            </p>
            <div className="hero__ctas">
              <Button to="/consulting-services" variant="white">
                Our Services
              </Button>
              <Button to="/contact" variant="ghost-light">
                Schedule a Consultation
              </Button>
            </div>
            <dl className="hero__stats">
              <div className="hero__stat">
                <dt className="hero__stat-label">Institutions served</dt>
                <dd className="hero__stat-value">{CLIENT_COUNT}+</dd>
              </div>
              <div className="hero__stat">
                <dt className="hero__stat-label">Portfolios reviewed</dt>
                <dd className="hero__stat-value">$40M&ndash;$5B</dd>
              </div>
              <div className="hero__stat">
                <dt className="hero__stat-label">Years in banking</dt>
                <dd className="hero__stat-value">25+</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* Leadership feature: Ted's perspective, free-standing after the hero */}
      <section className="leader">
        <div className="container">
          <figure className="leader__card">
            <div className="leader__person">
              <img
                className="leader__photo"
                src={tedPhoto}
                width="250"
                height="250"
                loading="lazy"
                alt="Ted Ahn"
              />
              <figcaption>
                <span className="leader__name">Ted Ahn</span>
                <span className="leader__role">Team Leader &amp; Director, Credit Risk</span>
                <span className="leader__creds">
                  25+ years in banking &middot; 9 years as external and internal auditor
                </span>
              </figcaption>
            </div>
            <div>
              <p className="eyebrow">A Word From Our Team Leader</p>
              <blockquote className="leader__quote">
                <p>
                  &ldquo;Based on our experience servicing financial institutions in the
                  Tri-State area... the credit risk management function is more than
                  just an assertion that a loan is properly classified, but also to
                  evaluate for any potential impairment as well as determine the
                  impact on the Allowance for Credit Losses.&rdquo;
                </p>
              </blockquote>
              <Link className="text-link" to="/about">
                Meet the team &rarr;
              </Link>
            </div>
          </figure>
        </div>
      </section>

      {/* Services overview */}
      <section className="section">
        <div className="container">
          <p className="eyebrow">Services</p>
          <h2>Credit Risk &amp; Loan Review Services</h2>
          <p className="section-sub">
            Independent, objective analysis to support the credit decisions
            that matter most to your institution.
          </p>
          <div className="services-grid">
            {SERVICES.map(({ id, slug, name, summary }) => (
              <article key={id} className="card service-card">
                <h3>{name}</h3>
                <p>{summary}</p>
                <Link className="text-link" to={`/consulting-services/${slug}`}>
                  Learn more &rarr;
                </Link>
              </article>
            ))}
          </div>
          <p className="services-note">
            Every engagement is independent and objective, whether you need a
            full <Link to="/consulting-services/loan-review">independent loan review</Link>,
            a targeted <Link to="/consulting-services/due-diligence">credit review for an acquisition</Link>,
            or an annual <Link to="/consulting-services/stress-testing">loan portfolio review and stress test</Link>.
            CRF Advisors also provides assistance with 10-K and 10-Q financial
            statement preparation and disclosures in compliance with GAAP and
            SEC regulation.
          </p>
        </div>
      </section>

      {/* Approach: 3-col on blue gradient */}
      <section className="approach">
        <div className="container">
          <p className="eyebrow eyebrow--light">Our Approach</p>
          <h2 className="approach__heading">
            Objective Insight, Consistent Methodology
          </h2>
          <div className="approach__grid">
            {APPROACH.map(({ title, body }) => (
              <div key={title} className="approach__item">
                <h3>{title}</h3>
                <p>{body}</p>
              </div>
            ))}
          </div>
          <Link className="approach__link" to="/consulting-services">
            Learn more about our approach &rarr;
          </Link>
        </div>
      </section>

      {/* Process snapshot */}
      <section className="section section--off-white">
        <div className="container">
          <p className="eyebrow">Process</p>
          <h2>Our Loan Review Process</h2>
          <ol className="process">
            {PROCESS_STEPS.map(({ title, body }, i) => (
              <li key={title} className="process__step">
                <span className="process__number" aria-hidden="true">
                  {i + 1}
                </span>
                <h3 className="process__title">{title}</h3>
                <p className="process__body">{body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Client trust bar */}
      <section className="section trust">
        <div className="container">
          <p className="eyebrow">Clients</p>
          <h2 className="trust__heading">
            Trusted by {CLIENT_COUNT}+ banks, credit unions, non-profit
            organizations, and financial services companies across the
            Tri-State area and beyond
          </h2>
          <ul className="trust__pills">
            {featuredClients.map(({ name, city }) => (
              <li key={name} className="trust__pill">
                <span className="trust__pill-name">{name}</span>
                <span className="trust__pill-city">{city}</span>
              </li>
            ))}
          </ul>
          <Link className="text-link" to="/clients">
            View all {CLIENT_COUNT} clients &rarr;
          </Link>
        </div>
      </section>

      <CTABanner
        heading="Ready to strengthen your credit oversight?"
        subtext="Talk with our team about loan review, CECL, or stress testing for your institution."
      />
    </main>
  )
}
