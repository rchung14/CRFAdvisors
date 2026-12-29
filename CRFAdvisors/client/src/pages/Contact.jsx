import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { MapPin, Phone, Mail, Clock } from 'lucide-react'
import Seo from '../components/Seo'
import { ROUTES_META } from '../seo/routesMeta'
import PageHero from '../components/PageHero'
import { API_URL, CONTACT } from '../config'
import { photo } from '../data/photos'
import '../styles/Contact.css'

const SERVICE_OPTIONS = [
  'Loan Review',
  'Due Diligence',
  'Portfolio Stress Testing',
  'CECL Methodology & ACL Review',
  'CECL Implementation',
  'Training',
  'General Inquiry',
]

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// The API host sleeps when idle and can take ~20s+ to wake. Show a
// reassurance after SLOW_MS and give up waiting after TIMEOUT_MS.
const SLOW_MS = 5000
const TIMEOUT_MS = 60000

const INITIAL_FORM = {
  name: '',
  institution: '',
  email: '',
  phone: '',
  service: '',
  message: '',
  website: '', // honeypot — humans never see or fill this
}

// Mirrored on the server; client-side copy exists only for instant feedback.
function validate(form) {
  const errors = {}
  if (!form.name.trim() || form.name.length > 100) {
    errors.name = 'Please enter your name.'
  }
  if (!form.institution.trim() || form.institution.length > 150) {
    errors.institution = 'Please enter your institution or company.'
  }
  if (!EMAIL_RE.test(form.email) || form.email.length > 254) {
    errors.email = 'Please enter a valid email address.'
  }
  if (form.phone && form.phone.length > 30) {
    errors.phone = 'Please enter a valid phone number.'
  }
  if (form.service && !SERVICE_OPTIONS.includes(form.service)) {
    errors.service = 'Please choose a service from the list.'
  }
  if (!form.message.trim() || form.message.length > 5000) {
    errors.message = 'Please enter a message.'
  }
  return errors
}

export default function Contact() {
  const [form, setForm] = useState(INITIAL_FORM)
  const [errors, setErrors] = useState({})
  // 'sending' | 'sent' | 'error' | 'timeout'
  const [status, setStatus] = useState(null)
  const [slow, setSlow] = useState(false)
  const woken = useRef(false)
  const navigate = useNavigate()

  // On first focus inside the form, wake the API so it's ready by submit.
  const wakeServer = () => {
    if (woken.current) return
    woken.current = true
    fetch(`${API_URL}/api/health`, { cache: 'no-store' }).catch(() => {})
  }

  // After a successful send, give the visitor a moment to read the
  // confirmation, then return them to the homepage.
  useEffect(() => {
    if (status !== 'sent') return
    const timer = setTimeout(() => navigate('/'), 4000)
    return () => clearTimeout(timer)
  }, [status, navigate])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const validationErrors = validate(form)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setStatus('sending')
    setSlow(false)
    const slowTimer = setTimeout(() => setSlow(true), SLOW_MS)
    const controller = new AbortController()
    const abortTimer = setTimeout(() => controller.abort(), TIMEOUT_MS)
    try {
      const response = await fetch(`${API_URL}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
        signal: controller.signal,
      })
      if (response.ok) {
        setStatus('sent')
        setForm(INITIAL_FORM)
      } else {
        setStatus('error')
      }
    } catch (err) {
      // A timed-out request may still have been delivered; the form keeps
      // the typed message either way.
      setStatus(err?.name === 'AbortError' ? 'timeout' : 'error')
    } finally {
      clearTimeout(slowTimer)
      clearTimeout(abortTimer)
      setSlow(false)
    }
  }

  return (
    <main id="main" tabIndex={-1} className="page">
      <Seo {...ROUTES_META['/contact']} />

      <PageHero
        title="Get in Touch"
        breadcrumb="Contact Us"
        subtext="Looking to see if a CRF Advisors service is a good fit? Fill out the form and we'll follow up promptly."
        photo={photo('page-contact')}
        imageAlt="Business professionals in discussion, representing a consultation with CRF Advisors"
      />

      <section className="section">
        <div className="container contact-grid">
          {/* Form */}
          <div className="contact-form-col">
            <h2>Tell Us About Your Institution</h2>

            <p className="contact-intro">
              Tell us a little about your institution and what you’re looking to
              accomplish. After you reach out, a senior credit professional
              follows up, typically within one business day, to learn more about
              your portfolio, timing, and objectives. There is no cost or
              obligation for an initial conversation.
            </p>
            <p className="contact-intro">
              Most engagements begin with a short scoping discussion to understand
              your portfolio composition, recent examination history, and the
              outcome you need, whether that’s an independent loan review, CECL or
              ACL support, credit due diligence for a pending transaction, or
              portfolio stress testing. From there we propose a scope, timeline,
              and fee tailored to your institution’s size and complexity.
            </p>

            {status === 'sent' ? (
              <p className="contact-success" role="status">
                Thank you, your message has been sent. We typically respond
                within 1 business day. Taking you back to the homepage&hellip;
              </p>
            ) : (
              <form
                className="contact-form"
                onSubmit={handleSubmit}
                onFocus={wakeServer}
                noValidate
              >
                <div className="form-field">
                  <label htmlFor="name">Name *</label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    maxLength={100}
                    value={form.name}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.name)}
                    required
                  />
                  {errors.name && <span className="form-error">{errors.name}</span>}
                </div>

                <div className="form-field">
                  <label htmlFor="institution">Institution / Company *</label>
                  <input
                    id="institution"
                    name="institution"
                    type="text"
                    autoComplete="organization"
                    maxLength={150}
                    value={form.institution}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.institution)}
                    required
                  />
                  {errors.institution && (
                    <span className="form-error">{errors.institution}</span>
                  )}
                </div>

                <div className="form-row">
                  <div className="form-field">
                    <label htmlFor="email">Email *</label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      maxLength={254}
                      value={form.email}
                      onChange={handleChange}
                      aria-invalid={Boolean(errors.email)}
                      required
                    />
                    {errors.email && <span className="form-error">{errors.email}</span>}
                  </div>

                  <div className="form-field">
                    <label htmlFor="phone">Phone</label>
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      maxLength={30}
                      value={form.phone}
                      onChange={handleChange}
                      aria-invalid={Boolean(errors.phone)}
                    />
                    {errors.phone && <span className="form-error">{errors.phone}</span>}
                  </div>
                </div>

                <div className="form-field">
                  <label htmlFor="service">Service Interest</label>
                  <select
                    id="service"
                    name="service"
                    value={form.service}
                    onChange={handleChange}
                  >
                    <option value="">Select a service…</option>
                    {SERVICE_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field">
                  <label htmlFor="message">Message *</label>
                  <textarea
                    id="message"
                    name="message"
                    maxLength={5000}
                    value={form.message}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.message)}
                    required
                  />
                  {errors.message && <span className="form-error">{errors.message}</span>}
                </div>

                {/* Honeypot — hidden from humans, bots fill it */}
                <div className="form-honeypot" aria-hidden="true">
                  <label htmlFor="website">Website</label>
                  <input
                    id="website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={form.website}
                    onChange={handleChange}
                  />
                </div>

                <p className="form-notice">
                  Please do not include confidential customer, borrower, or
                  account information in this form. We use what you submit only
                  to respond to your inquiry, as described in our{' '}
                  <Link to="/privacy">Privacy Policy</Link>.
                </p>

                <div className="form-actions">
                  <button
                    className="btn btn--primary"
                    type="submit"
                    disabled={status === 'sending'}
                  >
                    {status === 'sending' ? 'Sending…' : 'Send Message'}
                  </button>
                </div>

                <p className="contact-pending" role="status">
                  {status === 'sending' && slow
                    ? 'Still sending, this can take up to a minute.'
                    : ''}
                </p>

                {(status === 'error' || status === 'timeout') && (
                  <p className="contact-error" role="alert">
                    {status === 'timeout'
                      ? 'We couldn’t confirm that your message was delivered. '
                      : 'Something went wrong sending your message. '}
                    Your message is still in the form. You can try again, or
                    reach us directly at{' '}
                    <a href={CONTACT.phoneHref}>{CONTACT.phone}</a> or{' '}
                    <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>.
                  </p>
                )}
              </form>
            )}
          </div>

          {/* Direct contact info */}
          <aside className="contact-info card">
            <h3>Direct Contact</h3>
            <p className="contact-info__name">Ted Ahn, Team Leader</p>
            <ul className="contact-info__list">
              <li>
                <Phone size={18} aria-hidden="true" />
                <a href={CONTACT.phoneHref}>{CONTACT.phone}</a>
              </li>
              <li>
                <Mail size={18} aria-hidden="true" />
                <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
              </li>
              <li>
                <MapPin size={18} aria-hidden="true" />
                <span>{CONTACT.location}</span>
              </li>
            </ul>
            <p className="contact-info__badge">
              <Clock size={16} aria-hidden="true" />
              <span>We typically respond within 1 business day.</span>
            </p>
          </aside>
        </div>
      </section>
    </main>
  )
}
