import { Link } from 'react-router-dom'
import { Accordion, PageHero, Reveal } from '../components/ui'
import { ArrowRight, Box, Check, Globe, ShieldCheck, Snowflake, Truck } from '../components/Icons'
import { useHashScroll } from '../lib/hooks'
import { useSite } from '../lib/store'

const STEP_ICONS = [Box, Snowflake, ShieldCheck, Truck]

export default function Shipping() {
  const { content } = useSite()
  const { logistics, markets } = content
  useHashScroll()

  return (
    <>
      <PageHero
        eyebrow="Shipping & logistics"
        title="Cold chain, customs,"
        accent="and a real delivery window."
        body="Food travelling thousands of kilometres needs more than a courier label. Here is exactly how a Needful shipment is built, cleared and delivered."
        meta={
          <>
            <span>UK 4–6 days</span>
            <span>US &amp; Canada 5–8 days</span>
            <span>Quotes from 5 kg</span>
            <span>Tracked door to door</span>
          </>
        }
      />

      <section className="section container">
        <div className="section-head">
          <div>
            <p className="eyebrow">
              <span className="eyebrow__dot" aria-hidden="true" />
              The route
            </p>
            <h2 className="section-head__title">
              Four steps, <em>one team.</em>
            </h2>
          </div>
        </div>
        <ol className="steps steps--wide">
          {logistics.steps.map((step, index) => {
            const Icon = STEP_ICONS[index % STEP_ICONS.length]
            return (
              <Reveal key={step.title} className="step" delay={index * 70}>
                <div className="step__top">
                  <span className="step__num">{String(index + 1).padStart(2, '0')}</span>
                  <Icon size={22} />
                </div>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </Reveal>
            )
          })}
        </ol>
      </section>

      <section className="section section--paper">
        <div className="container">
          <div className="section-head">
            <div>
              <p className="eyebrow">
                <span className="eyebrow__dot" aria-hidden="true" />
                Delivery markets
              </p>
              <h2 className="section-head__title">
                Three routes, <em>published windows.</em>
              </h2>
            </div>
          </div>
          <div className="route-table" role="table" aria-label="Delivery markets">
            <div className="route-table__head" role="row">
              <span role="columnheader">Market</span>
              <span role="columnheader">Transit</span>
              <span role="columnheader">Delivery hubs</span>
              <span role="columnheader">Notes</span>
            </div>
            {markets.map((market) => (
              <div key={market.code} className="route-table__row" role="row">
                <span role="cell" className="route-table__market">
                  <span className="route-table__code">{market.code}</span>
                  {market.name}
                </span>
                <span role="cell" className="route-table__eta">
                  {market.eta}
                </span>
                <span role="cell">{market.hubs}</span>
                <span role="cell" className="route-table__note">
                  {market.note}
                </span>
              </div>
            ))}
          </div>
          <div className="quote-box">
            <div>
              <Globe size={22} />
              <h3>What is in a quote</h3>
              <p>
                You receive one figure covering sourcing at listed prices, packing materials, air freight by weight and
                last-mile delivery. Duties and local taxes are the recipient's responsibility and are shown separately
                where we can estimate them.
              </p>
            </div>
            <ul>
              <li>
                <Check size={15} /> Packed weight, photographed and recorded
              </li>
              <li>
                <Check size={15} /> Customs invoice and HS-coded packing list
              </li>
              <li>
                <Check size={15} /> Optional transit insurance on request
              </li>
              <li>
                <Check size={15} /> One revision to the list before payment
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section className="section container">
        <div className="pack-split">
          <div className="pack-card">
            <div className="pack-card__head">
              <Box size={22} />
              <h2>How it is packed</h2>
            </div>
            <ul className="check-list">
              {logistics.packaging.map((item) => (
                <li key={item}>
                  <Check size={16} /> {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="pack-card pack-card--warn">
            <div className="pack-card__head">
              <ShieldCheck size={22} />
              <h2>What cannot travel</h2>
            </div>
            <ul className="check-list">
              {logistics.restrictions.map((item) => (
                <li key={item}>
                  <span className="check-list__dot" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
            <p className="pack-card__foot">
              Rules change by destination. Send the list and we check it against current import guidance before you pay.
            </p>
          </div>
        </div>
      </section>

      <section className="section section--paper" id="faq">
        <div className="container section-split">
          <div>
            <p className="eyebrow">
              <span className="eyebrow__dot" aria-hidden="true" />
              Shipping FAQ
            </p>
            <h2 className="section-head__title">
              The full <em>answers.</em>
            </h2>
            <p className="section-head__body">
              Still unsure about a line, a destination or a date? Message us — we answer shipping questions within one
              working day.
            </p>
            <Link to="/contact" className="btn btn--primary">
              Ask a shipping question <ArrowRight size={16} />
            </Link>
          </div>
          <Accordion items={logistics.faqs} />
        </div>
      </section>
    </>
  )
}
