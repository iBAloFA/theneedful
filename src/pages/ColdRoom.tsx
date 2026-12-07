import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Stepper } from '../components/ui'
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock,
  Mail,
  MapPin,
  Snowflake,
  Sparkles,
  WhatsApp,
} from '../components/Icons'
import { asset, mailtoHref, waHref } from '../lib/format'
import { useHashScroll } from '../lib/hooks'
import { iceOrderMessage, rentalMessage } from '../lib/messages'
import { useSite } from '../lib/store'

export default function ColdRoom() {
  const { content, price } = useSite()
  const { coldRoom, rentals } = content
  const [qty, setQty] = useState<Record<string, number>>({})
  useHashScroll()

  const selected = coldRoom.products
    .filter((item) => (qty[item.id] || 0) > 0)
    .map((item) => ({ item, qty: qty[item.id] }))
  const subtotal = selected.reduce((total, line) => total + line.item.price * line.qty, 0)
  const orderHref = waHref(content.contact.whatsapp, iceOrderMessage(content, selected, { price }, subtotal))

  const zoneList = useMemo(() => coldRoom.zones, [coldRoom.zones])

  return (
    <>
      <section className="cold-hero">
        <div className="container cold-hero__grid">
          <div className="cold-hero__copy">
            <p className="eyebrow eyebrow--ice">
              <span className="eyebrow__dot" aria-hidden="true" />
              {coldRoom.eyebrow}
            </p>
            <h1 className="cold-hero__title">
              Ice, made <em>on schedule.</em>
            </h1>
            <p className="cold-hero__body">{coldRoom.body}</p>
            <div className="cold-hero__ctas">
              <a className="btn btn--ice" href="#ice">
                Build an ice order <ArrowRight size={16} />
              </a>
              <a className="btn btn--ice-ghost" href="#rentals">
                Rent a machine <ArrowUpRight size={16} />
              </a>
            </div>
            <ul className="cold-hero__facts">
              <li>
                <Snowflake size={16} /> Filtered water, calibrated freeze
              </li>
              <li>
                <Clock size={16} /> Same-day order cut-offs
              </li>
              <li>
                <MapPin size={16} /> Lekki hub, Lagos
              </li>
            </ul>
          </div>
          <div className="cold-hero__media">
            <img src={asset(coldRoom.image)} alt="Clear ice cubes fresh from the cold room" />
            <div className="cold-hero__chip">
              <strong>0°C</strong>
              <span>cold room floor</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section container" id="ice">
        <div className="section-head">
          <div>
            <p className="eyebrow eyebrow--ice">
              <span className="eyebrow__dot" aria-hidden="true" />
              Ice by the bag
            </p>
            <h2 className="section-head__title">
              Clear, block or crushed — <em>your call.</em>
            </h2>
            <p className="section-head__body">
              Weigh up your order, then send it straight to the cold room on WhatsApp. Delivery is quoted by zone and
              confirmed with you before dispatch.
            </p>
          </div>
        </div>

        <div className="ice-grid">
          <div className="ice-list">
            {coldRoom.products.map((item) => (
              <article key={item.id} className={`ice-row ${item.available ? '' : 'is-out'}`}>
                <div className="ice-row__main">
                  <div className="ice-row__title">
                    <h3>{item.name}</h3>
                    {item.badge && <span className="pill pill--ice">{item.badge}</span>}
                    {!item.available && <span className="pill pill--out">Unavailable</span>}
                  </div>
                  <span className="ice-row__size">{item.size}</span>
                  <p>{item.blurb}</p>
                </div>
                <div className="ice-row__side">
                  <strong>{price(item.price)}</strong>
                  <Stepper
                    value={qty[item.id] || 0}
                    onChange={(next) => setQty((current) => ({ ...current, [item.id]: next }))}
                    label={`${item.name}, ${item.size}`}
                  />
                </div>
              </article>
            ))}
          </div>

          <aside className="ice-summary">
            <div className="ice-summary__top">
              <Snowflake size={18} />
              <h3>Ice order</h3>
            </div>
            {selected.length === 0 ? (
              <p className="ice-summary__empty">
                Add bags on the left. The cold room confirms the delivery slot on WhatsApp — nothing is charged here.
              </p>
            ) : (
              <ul className="ice-summary__lines">
                {selected.map((line) => (
                  <li key={line.item.id}>
                    <span>
                      {line.qty} × {line.item.name}
                      <small>{line.item.size}</small>
                    </span>
                    <strong>{price(line.item.price * line.qty)}</strong>
                  </li>
                ))}
              </ul>
            )}
            <div className="ice-summary__total">
              <span>Subtotal</span>
              <strong>{price(subtotal)}</strong>
            </div>
            {selected.length > 0 ? (
              <a className="btn btn--ice btn--wide" href={orderHref} target="_blank" rel="noreferrer">
                <WhatsApp size={17} /> Send ice order
              </a>
            ) : (
              <button type="button" className="btn btn--ice btn--wide" disabled>
                <WhatsApp size={17} /> Send ice order
              </button>
            )}
            <p className="ice-summary__note">
              Delivery is added by zone. {coldRoom.notes[0]}
            </p>
          </aside>
        </div>

        <div className="ice-lower">
          <div className="zone-card">
            <h3>Delivery zones &amp; cut-offs</h3>
            <ul>
              {zoneList.map((zone) => (
                <li key={zone.name}>
                  <span>
                    {zone.name}
                    <small>{zone.note}</small>
                  </span>
                  <strong>{zone.eta}</strong>
                </li>
              ))}
            </ul>
            <p className="zone-card__note">Outside these zones? Ask — we quote scheduled drops individually.</p>
          </div>
          <div className="ice-notes">
            <h3>Good to know</h3>
            <ul>
              {coldRoom.notes.map((note) => (
                <li key={note}>
                  <Check size={16} /> {note}
                </li>
              ))}
            </ul>
            <div className="ice-notes__contact">
              <p>Need a standing order for a bar, kitchen or hotel?</p>
              <Link to="/contact" className="text-link text-link--ice">
                Set up a cold room account <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section rental-band" id="rentals">
        <div className="container">
          <div className="section-head">
            <div>
              <p className="eyebrow">
                <span className="eyebrow__dot" aria-hidden="true" />
                Machine rental
              </p>
              <h2 className="section-head__title">
                Your own supply, <em>without the capex.</em>
              </h2>
              <p className="section-head__body">
                Three commercial cube machines, delivered and installed. Rates include sanitisation and the first
                service; the deposit is refundable on return in good condition.
              </p>
            </div>
          </div>

          <div className="rental-grid">
            {rentals.map((rental) => {
              const href = waHref(content.contact.whatsapp, rentalMessage(content, rental, { price }))
              const mail = mailtoHref(
                content.contact.email,
                `Machine rental enquiry — ${rental.name}`,
                rentalMessage(content, rental, { price }),
              )
              return (
                <article key={rental.id} className="rental-card">
                  <div className="rental-card__top">
                    <Sparkles size={20} />
                    <span className={`pill ${rental.available ? 'pill--ok' : 'pill--out'}`}>
                      {rental.available ? 'Available' : 'On request'}
                    </span>
                  </div>
                  <h3>{rental.name}</h3>
                  <p className="rental-card__output">{rental.output}</p>
                  <dl className="rental-card__specs">
                    <div>
                      <dt>Power</dt>
                      <dd>{rental.power}</dd>
                    </div>
                    <div>
                      <dt>Storage</dt>
                      <dd>{rental.storage}</dd>
                    </div>
                  </dl>
                  <div className="rental-card__rates">
                    <div>
                      <span>Daily</span>
                      <strong>{price(rental.daily)}</strong>
                    </div>
                    <div>
                      <span>Weekly</span>
                      <strong>{price(rental.weekly)}</strong>
                    </div>
                    <div>
                      <span>Monthly</span>
                      <strong>{price(rental.monthly)}</strong>
                    </div>
                  </div>
                  <p className="rental-card__deposit">Refundable deposit {price(rental.deposit)}</p>
                  <ul className="rental-card__includes">
                    {rental.includes.map((item) => (
                      <li key={item}>
                        <Check size={14} /> {item}
                      </li>
                    ))}
                  </ul>
                  <div className="rental-card__ctas">
                    <a className="btn btn--dark btn--wide" href={href} target="_blank" rel="noreferrer">
                      <WhatsApp size={16} /> Request this machine
                    </a>
                    {content.contact.email && (
                      <a className="rental-card__mail" href={mail}>
                        <Mail size={14} /> Enquire by email
                      </a>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
          <p className="rental-band__foot">
            All machines are delivered by our team, installed on site and checked before handover. Minimum rental:
            three days.
          </p>
        </div>
      </section>

      <section className="section container cold-cta">
        <div>
          <p className="eyebrow">
            <span className="eyebrow__dot" aria-hidden="true" />
            Cold room desk
          </p>
          <h2>Same-day ice, or a machine on site this week.</h2>
          <p>{content.contact.hours}</p>
        </div>
        <div className="cold-cta__actions">
          <Link to="/contact" className="btn btn--primary">
            Contact the cold room <ArrowRight size={16} />
          </Link>
          {content.contact.phone && (
            <a className="btn btn--ghost" href={`tel:${content.contact.phone.replace(/[^\d+]/g, '')}`}>
              Call {content.contact.phone}
            </a>
          )}
        </div>
      </section>
    </>
  )
}
