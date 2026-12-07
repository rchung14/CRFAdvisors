import { SITE_URL, ORG_ID, ORG_SCHEMA, breadcrumbSchema, breadcrumbTrail, faqSchema } from '../config'
import { SERVICES } from '../data/services'
import { SERVICE_PAGE_META_LIST } from '../data/servicePagesMeta'
import { TEAM } from '../data/team'
import { CLIENT_COUNT } from '../data/clients'
import homeHeroAvif from '../assets/financial-district-skyline-hero.avif'
import aboutHeroAvif from '../assets/page-about.avif'
import clientsHeroAvif from '../assets/page-clients.avif'
import contactHeroAvif from '../assets/page-contact.avif'
import consultingServicesHeroAvif from '../assets/svc-hub.avif'

// Single source of truth for per-route SEO metadata. Consumed by:
//  - the Seo component at runtime (client-side navigation)
//  - scripts/prerender.mjs at build time (static HTML for crawlers)
//
// heroImageAvif (where present) is each route's LCP image, used to emit a
// single <link rel="preload"> in <head> at prerender time — the page's own
// <img>/<picture> markup renders too far into <body> for the preload scanner
// to discover it early enough on its own.

const WEBSITE_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'CRF Advisors, Inc.',
  url: SITE_URL,
  publisher: { '@id': ORG_ID },
  description:
    'Independent loan review, credit review, and loan portfolio review for banks, credit unions, non-profit organizations, and financial services companies.',
}

const PERSON_SCHEMAS = TEAM.map(({ name, title, bio }) => ({
  '@context': 'https://schema.org',
  '@type': 'Person',
  name,
  jobTitle: title,
  worksFor: { '@id': ORG_ID },
  description: bio,
}))

// Hub-level Service schemas point at each dedicated service page.
const SERVICE_SCHEMAS = SERVICES.map(({ name, summary, slug }) => ({
  '@context': 'https://schema.org',
  '@type': 'Service',
  '@id': `${SITE_URL}/consulting-services/${slug}`,
  url: `${SITE_URL}/consulting-services/${slug}`,
  name,
  description: summary,
  serviceType: name,
  provider: { '@id': ORG_ID },
  areaServed: ['PA', 'NJ', 'DE', 'MD', 'NY'],
}))

// One ROUTES_META entry per dedicated service page, each carrying its own
// Service + FAQPage + 3-level BreadcrumbList structured data.
const SERVICE_PAGE_META = Object.fromEntries(
  SERVICE_PAGE_META_LIST.map((p) => [
    `/consulting-services/${p.slug}`,
    {
      path: `/consulting-services/${p.slug}`,
      title: p.metaTitle,
      description: p.metaDescription,
      schemas: [
        ORG_SCHEMA,
        breadcrumbTrail([
          { name: 'Home', path: '/' },
          { name: 'Consulting Services', path: '/consulting-services' },
          { name: p.breadcrumb, path: `/consulting-services/${p.slug}` },
        ]),
        {
          '@context': 'https://schema.org',
          '@type': 'Service',
          '@id': `${SITE_URL}/consulting-services/${p.slug}`,
          url: `${SITE_URL}/consulting-services/${p.slug}`,
          name: p.h1,
          description: p.metaDescription,
          serviceType: p.eyebrow,
          provider: { '@id': ORG_ID },
          areaServed: ['PA', 'NJ', 'DE', 'MD', 'NY'],
        },
        faqSchema(p.faqs),
      ],
      heroImageAvif: p.bannerAvif,
    },
  ])
)

export const ROUTES_META = {
  '/': {
    path: '/',
    title: 'CRF Advisors | Independent Loan Review & Credit Risk Management',
    description:
      'Independent loan review, credit review, CECL, and portfolio stress testing for banks and credit unions in Pennsylvania, New Jersey, Delaware, and Maryland.',
    schemas: [ORG_SCHEMA, WEBSITE_SCHEMA],
    heroImageAvif: homeHeroAvif,
  },
  '/consulting-services': {
    path: '/consulting-services',
    title: 'Loan Review & Credit Risk Consulting Services | CRF Advisors',
    description:
      'Independent loan review, credit due diligence, CECL implementation, portfolio stress testing, and ALLL methodology review for banks and FCUs.',
    schemas: [
      ORG_SCHEMA,
      breadcrumbSchema('Consulting Services', '/consulting-services'),
      ...SERVICE_SCHEMAS,
    ],
    heroImageAvif: consultingServicesHeroAvif,
  },
  '/clients': {
    path: '/clients',
    title: 'Clients | Loan Review for Banks & Credit Unions | CRF Advisors',
    description: `Independent loan review and credit review for ${CLIENT_COUNT}+ banks, credit unions, and financial services companies across the Tri-State area. References on request.`,
    schemas: [ORG_SCHEMA, breadcrumbSchema('Clients', '/clients')],
    heroImageAvif: clientsHeroAvif,
  },
  '/about': {
    path: '/about',
    title: 'About CRF Advisors | Credit Review & Loan Portfolio Experts',
    description:
      'Meet the CRF Advisors team: senior credit professionals providing independent loan review, credit review, and CECL support to banks and credit unions since 2010.',
    schemas: [ORG_SCHEMA, breadcrumbSchema('About Us', '/about'), ...PERSON_SCHEMAS],
    heroImageAvif: aboutHeroAvif,
  },
  '/contact': {
    path: '/contact',
    title: 'Contact CRF Advisors | Loan Review & Credit Risk Consultants',
    description:
      'Contact CRF Advisors to discuss independent loan review, credit review, CECL implementation, or portfolio stress testing for your financial institution.',
    schemas: [ORG_SCHEMA, breadcrumbSchema('Contact Us', '/contact')],
    heroImageAvif: contactHeroAvif,
  },
  '/privacy': {
    path: '/privacy',
    title: 'Privacy Policy | CRF Advisors',
    description:
      'How CRF Advisors collects, uses, and protects information submitted through this website.',
    schemas: [ORG_SCHEMA, breadcrumbSchema('Privacy Policy', '/privacy')],
  },
  '/terms': {
    path: '/terms',
    title: 'Terms of Service | CRF Advisors',
    description:
      'Terms governing the use of the CRF Advisors website, including disclaimers and intellectual property.',
    schemas: [ORG_SCHEMA, breadcrumbSchema('Terms of Service', '/terms')],
  },
  '/accessibility': {
    path: '/accessibility',
    title: 'Accessibility Statement | CRF Advisors',
    description:
      'CRF Advisors is committed to an accessible website for all visitors, targeting WCAG 2.1 AA conformance. Learn about our measures and how to report barriers.',
    schemas: [ORG_SCHEMA, breadcrumbSchema('Accessibility Statement', '/accessibility')],
  },
  ...SERVICE_PAGE_META,
}
