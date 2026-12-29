import { Link } from 'react-router-dom'
import { Award, Users, ShieldCheck } from 'lucide-react'
import Seo from '../components/Seo'
import { ROUTES_META } from '../seo/routesMeta'
import PageHero from '../components/PageHero'
import CTABanner from '../components/CTABanner'
import { TEAM } from '../data/team'
import { COMBINED_YEARS } from '../data/stats'
import { photo } from '../data/photos'
import '../styles/About.css'

const DIFFERENTIATORS = [
  {
    icon: Award,
    title: `${COMBINED_YEARS} Years of Combined Experience`,
    body: `Our team brings ${COMBINED_YEARS} years of combined banking experience to community banks, savings institutions, and credit unions across Pennsylvania, New Jersey, Delaware, and Maryland.`,
  },
  {
    icon: Users,
    title: 'Staffed to Engagement Complexity',
    body: 'Every engagement is staffed at the proper experience level relative to portfolio size and complexity, so you are not paying to train junior analysts.',
  },
  {
    icon: ShieldCheck,
    title: 'Integrity-First Engagements',
    body: 'We engage only with clients where management demonstrates a high degree of integrity and where our full independence can be maintained.',
  },
]

// Photo-less editorial row: name and title anchor a fixed left column, the
// full bio flows in a wide readable measure on the right. Long bios read
// naturally with no photos, placeholders, or Read more toggles.
function TeamMember({ name, title, bio }) {
  return (
    <article className="team-row">
      <div className="team-row__ident">
        <h3 className="team-row__name">{name}</h3>
        <p className="team-row__title">{title}</p>
      </div>
      <p className="team-row__bio">{bio}</p>
    </article>
  )
}

export default function About() {
  return (
    <main id="main" tabIndex={-1} className="page">
      <Seo {...ROUTES_META['/about']} />

      <PageHero
        title="About CRF Advisors, Inc."
        breadcrumb="About Us"
        photo={photo('page-about')}
        focus="center 57%"
        imageAlt="Professionals meeting around a conference table"
      />

      {/* Firm overview */}
      <section className="section">
        <div className="container">
          <p className="eyebrow">About</p>
          <h2>Independent Credit Risk Management Since 2010</h2>
          <div className="text-block firm-overview">
            <p>
              CRF Advisors is a Tri-State credit risk firm, based in
              Fort Washington, serving financial institutions, non-profit
              organizations, and financial services companies. We focus on assisting clients with the identification of
              potential credit issues through{' '}
              <Link to="/consulting-services/loan-review">independent loan review</Link>,
              loan portfolio credit review, and{' '}
              <Link to="/consulting-services/stress-testing">portfolio stress testing</Link>.
            </p>
            <p>
              Specialties include implementation of allowance (CECL/ACL) methodology to ensure
              compliance with{' '}
              <a href="https://www.ffiec.gov" target="_blank" rel="noopener noreferrer">
                FFIEC
              </a>{' '}
              Interagency policy, the valuation of individually evaluated loans,
              accounting for loan modifications, and OREO. We also provide assistance with preparation
              and review of 10-K and 10-Q financial statements and disclosures in
              compliance with GAAP and SEC regulation.
            </p>
            <p>
              CRF Advisors engages only with clients where management
              demonstrates a high degree of integrity and where our independence
              can be fully maintained.
            </p>
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="section section--off-white">
        <div className="container">
          <p className="eyebrow">Team</p>
          <h2>Our Team</h2>
          <p className="section-sub">
            Experienced credit professionals with backgrounds in banking, audit, and
            regulatory compliance.
          </p>
          <div className="team-list">
            {TEAM.map((member) => (
              <TeamMember key={member.name} {...member} />
            ))}
          </div>
        </div>
      </section>

      {/* Why CRF */}
      <section className="section">
        <div className="container">
          <p className="eyebrow">Why CRF</p>
          <h2>Why Institutions Choose CRF Advisors</h2>
          <div className="why-grid">
            {DIFFERENTIATORS.map(({ icon, title, body }) => {
              const Icon = icon
              return (
              <div key={title} className="why-item">
                <Icon size={40} strokeWidth={1.5} className="why-item__icon" aria-hidden="true" />
                <h3>{title}</h3>
                <p>{body}</p>
              </div>
              )
            })}
          </div>
        </div>
      </section>

      <CTABanner
        heading="Work with a team that knows your industry."
        subtext="Independent credit expertise, scoped to your institution."
      />
    </main>
  )
}
