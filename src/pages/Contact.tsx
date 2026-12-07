import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { PageHero } from '../components/ui'
import {
  ArrowRight,
  Check,
  Clock,
  Instagram,
  Mail,
  MapPin,
  Phone,
  Snowflake,
  WhatsApp,
} from '../components/Icons'
import { mailtoHref, telHref, waHref } from '../lib/format'
import { useHashScroll } from '../lib/hooks'
import { useSite } from '../lib/store'

const TOPICS = ['Pantry quote', 'Ice order', 'Machine rental', 'Wholesale & bulk', 'Something else']

export default function Contact() {
  const { content } = useSite()
  const [name, setName] = useState('')
  const [topic, setTopic] = useState(TOPICS[0])
  const [message, setMessage] = useState('')
  const [destination, setDestination] = useState('')
  useHashScroll()

  const composed = useMemo(
    () =>
      [
        `Hello ${content.brand.name},`,
        '',
        `Topic: ${topic}`,
        destination ? `Destination: ${destination}` : '',
        name ? `Name: ${name}` : '',
        '',
        message || '(message)',
      ]
        .filter(Boolean)
        .join('\n'),
    [content.brand.name, topic, destination, name, message],
  )

  const ready = name.trim().length > 1 && message.trim().length > 4
  const wa = waHref(content.contact.whatsapp, composed)
  const mail = mailtoHref(content.contact.email, `${topic} — enquiry from ${name || 'a customer'}`, composed)

  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Tell us what"
        accent="is needed."
        body="A pantry list, an ice drop, a machine for the weekend or a wholesale conversation — it all reaches the same desk."
        meta={
          <>
            <span>Replies within 1 working day</span>
            <span>Lagos cold room · 24/7</span>
            <span>UK · US · CA shipping</span>
          </>
        }
      />

      <section className="section container">
        <div className="contact-grid">
          <form className="contact-form" onSubmit={(event) => event.preventDefault()}>
            <h2>Start the conversation</h2>
            <p className="contact-form__intro">
              Fill this in and the buttons below open WhatsApp or your mail app with the message ready to send. Nothing
              is stored on this site.
            </p>

            <label className="field">
              <span>Your name</span>
              <input
                type="text"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="e.g. Adaeze Okafor"
                autoComplete="name"
                required
              />
            </label>

            <div className="field-row">
              <label className="field">
                <span>What is it about?</span>
                <select value={topic} onChange={(event) => setTopic(event.target.value)}>
                  {TOPICS.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>Destination or delivery zone</span>
                <input
                  type="text"
                  value={destination}
                  onChange={(event) => setDestination(event.target.value)}
                  placeholder="e.g. London, UK · Lekki, Lagos"
                />
              </label>
            </div>

            <label className="field">
              <span>Message</span>
              <textarea
                rows={6}
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="The items you need, quantities, dates — or your question."
                required
              />
            </label>

            <div className="contact-form__actions">
              {ready ? (
                <>
                  <a className="btn btn--primary" href={wa} target="_blank" rel="noreferrer">
                    <WhatsApp size={17} /> Send on WhatsApp
                  </a>
                  {content.contact.email && (
                    <a className="btn btn--ghost" href={mail}>
                      <Mail size={17} /> Send by email
                    </a>
                  )}
                </>
              ) : (
                <>
                  <button type="button" className="btn btn--primary" disabled>
                    <WhatsApp size={17} /> Send on WhatsApp
                  </button>
                  <button type="button" className="btn btn--ghost" disabled>
                    <Mail size={17} /> Send by email
                  </button>
                </>
              )}
            </div>
            {!ready && <p className="contact-form__hint">Add your name and a short message to enable sending.</p>}
          </form>

          <aside className="contact-card">
            <p className="eyebrow">
              <span className="eyebrow__dot" aria-hidden="true" />
              Direct lines
            </p>
            <h2>Reach the desk</h2>
            <ul className="contact-lines">
              {content.contact.whatsapp && (
                <li>
                  <WhatsApp size={18} />
                  <div>
                    <span>WhatsApp</span>
                    <a href={waHref(content.contact.whatsapp, 'Hello The Needful,')} target="_blank" rel="noreferrer">
                      {content.contact.whatsapp}
                    </a>
                  </div>
                </li>
              )}
              {content.contact.phone && (
                <li>
                  <Phone size={18} />
                  <div>
                    <span>Phone</span>
                    <a href={telHref(content.contact.phone)}>{content.contact.phone}</a>
                  </div>
                </li>
              )}
              {content.contact.email && (
                <li>
                  <Mail size={18} />
                  <div>
                    <span>Email</span>
                    <a href={mailtoHref(content.contact.email, 'Enquiry', '')}>{content.contact.email}</a>
                  </div>
                </li>
              )}
              {content.contact.address && (
                <li>
                  <MapPin size={18} />
                  <div>
                    <span>Cold room &amp; packing hub</span>
                    <p>{content.contact.address}</p>
                  </div>
                </li>
              )}
              {content.contact.hours && (
                <li>
                  <Clock size={18} />
                  <div>
                    <span>Hours</span>
                    <p>{content.contact.hours}</p>
                  </div>
                </li>
              )}
              {content.contact.instagram && (
                <li>
                  <Instagram size={18} />
                  <div>
                    <span>Instagram</span>
                    <a href={content.contact.instagram} target="_blank" rel="noreferrer">
                      Follow the packing runs
                    </a>
                  </div>
                </li>
              )}
            </ul>
            {!content.contact.whatsapp && !content.contact.email && !content.contact.phone && (
              <p className="contact-card__empty">
                <Snowflake size={16} /> Contact numbers are being added by the team. The form above still prepares your
                message.
              </p>
            )}
            <div className="contact-card__links">
              <Link to="/pantry" className="text-link">
                Browse the pantry <ArrowRight size={14} />
              </Link>
              <Link to="/cold-room" className="text-link text-link--ice">
                Cold room &amp; rentals <ArrowRight size={14} />
              </Link>
            </div>
          </aside>
        </div>
      </section>

      <section className="section section--paper" id="about">
        <div className="container about-grid">
          <div className="about-grid__media">
            <img src={`${import.meta.env.BASE_URL}images/hero-pantry.webp`} alt="The Needful pantry packing run" loading="lazy" />
          </div>
          <div>
            <p className="eyebrow">
              <span className="eyebrow__dot" aria-hidden="true" />
              About us
            </p>
            <h2>{content.about.title}</h2>
            <p className="about-grid__body">{content.about.body}</p>
            <ul className="about-grid__points">
              {content.about.points.map((point) => (
                <li key={point}>
                  <Check size={16} /> {point}
                </li>
              ))}
            </ul>
            <div className="about-grid__markets">
              {content.markets.map((market) => (
                <span key={market.code}>
                  <strong>{market.code}</strong> {market.eta}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
