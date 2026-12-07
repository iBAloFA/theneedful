import { Link } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import { Accordion, Reveal, SectionHead } from '../components/ui'
import {
  ArrowRight,
  ArrowUpRight,
  Box,
  Snowflake,
  ShieldCheck,
  Sparkles,
  Thermometer,
  Truck,
  WhatsApp,
} from '../components/Icons'
import { asset, waHref } from '../lib/format'
import { useSite } from '../lib/store'

const STEP_ICONS = [Box, Sparkles, Thermometer, Truck]
const FEATURE_ICONS = [Sparkles, Thermometer, ShieldCheck, Truck]

export default function Home() {
  const { content, price } = useSite()
  const { hero, stats, features, categories, products, coldRoom, markets, logistics, about } = content
  const featured = products.filter((product) => product.featured && product.available).slice(0, 4)
  const fallback = products.filter((product) => product.available).slice(0, 4)
  const picks = featured.length >= 4 ? featured : [...featured, ...fallback].slice(0, 4)
  const ticker = [...categories.map((category) => category.name), 'Vacuum-sealed', 'Jute-packed', 'Customs-ready', 'Cold chain']

  return (
    <>
      <section className="hero">
        <div className="container hero__grid">
          <div className="hero__copy">
            <p className="eyebrow">
              <span className="eyebrow__dot" aria-hidden="true" />
              {hero.eyebrow}
            </p>
            <h1 className="hero__title">
              {hero.title} <em>{hero.accent}</em>
            </h1>
            <p className="hero__body">{hero.body}</p>
            <div className="hero__ctas">
              <Link className="btn btn--primary" to="/pantry">
                Shop the pantry <ArrowRight size={17} />
              </Link>
              <Link className="btn btn--ghost" to="/cold-room">
                <Snowflake size={17} /> Cold room &amp; ice
              </Link>
            </div>
            <ul className="hero__trust">
              <li>Sealed &amp; weighed in Lagos</li>
              <li>Door-to-door UK · US · CA</li>
              <li>Customs paperwork handled</li>
            </ul>
          </div>

          <div className="hero__media">
            <figure className="hero__figure">
              <img src={asset(hero.image)} alt="A pantry run of West African staples packed for export" fetchPriority="high" />
              <figcaption>{hero.imageCaption}</figcaption>
            </figure>
            <div className="hero__stamp" aria-hidden="true">
              <span>Cold chain</span>
              <strong>5–8 days</strong>
              <span>door to door</span>
            </div>
            <div className="hero__chip">
              <Truck size={16} /> Air freight · tracked
            </div>
          </div>
        </div>
        <div className="container">
          <dl className="stats">
            {stats.map((stat) => (
              <div key={stat.label} className="stats__item">
                <dt>{stat.label}</dt>
                <dd>{stat.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <div className="ticker" aria-hidden="true">
        <div className="ticker__track">
          {[...ticker, ...ticker].map((item, index) => (
            <span key={`${item}-${index}`}>
              {item}
              <i />
            </span>
          ))}
        </div>
      </div>

      <section className="section container">
        <SectionHead
          eyebrow="Two divisions, one standard"
          title="A pantry for the pot."
          accent="A cold room for the day."
          body="The Needful runs two businesses from one Lagos hub: international pantry shipping for the diaspora, and a local cold room for ice and machine rental. Same team, same discipline."
        />
        <div className="divisions">
          <Reveal className="division division--pantry">
            <div className="division__media">
              <img src={asset('images/pantry-grains.webp')} alt="Jute sacks and jars of pantry staples" loading="lazy" />
            </div>
            <div className="division__body">
              <p className="eyebrow">
                <span className="eyebrow__dot" aria-hidden="true" />
                Division 01 · Export
              </p>
              <h3>The Pantry</h3>
              <p>
                Rice, beans, garri, peppers, palm oil, smoked fish and the small comforts — sourced by hand, sealed
                properly and shipped to your door in the UK, US and Canada.
              </p>
              <Link to="/pantry" className="text-link">
                Explore the pantry <ArrowUpRight size={16} />
              </Link>
            </div>
          </Reveal>

          <Reveal className="division division--cold" delay={90}>
            <div className="division__media">
              <img src={asset(coldRoom.image)} alt="Clear ice cubes in a cold room" loading="lazy" />
            </div>
            <div className="division__body">
              <p className="eyebrow eyebrow--ice">
                <span className="eyebrow__dot" aria-hidden="true" />
                Division 02 · Lagos
              </p>
              <h3>The Cold Room</h3>
              <p>
                Clear ice, block ice and crushed ice by the bag, delivered same-day across Lekki and the island. Plus
                commercial ice machines for rent, installed and serviced.
              </p>
              <Link to="/cold-room" className="text-link text-link--ice">
                Visit the cold room <ArrowUpRight size={16} />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section section--paper">
        <div className="container">
          <SectionHead
            eyebrow="This week's pantry"
            title="What the bags"
            accent="are carrying."
            body="Every line is priced per pack. Build a list and we quote the freight by packed weight and destination."
            action={
              <Link to="/pantry" className="btn btn--ghost">
                Shop all {products.length} lines <ArrowRight size={16} />
              </Link>
            }
          />
          <div className="product-grid">
            {picks.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      <section className="section container">
        <SectionHead
          eyebrow="How it travels"
          title="Market stall to"
          accent="front door."
          body="One team handles the whole chain, so nothing is lost between the buyer in Lagos and the courier at your door."
        />
        <ol className="steps">
          {logistics.steps.map((step, index) => {
            const Icon = STEP_ICONS[index % STEP_ICONS.length]
            return (
              <Reveal key={step.title} delay={index * 70} className="step">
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

      <section className="section section--ink">
        <div className="container">
          <SectionHead
            eyebrow="Delivery network"
            title="Where we"
            accent="deliver."
            body="Three markets, one quote. Tell us the destination and we plan the route, paperwork and delivery window together."
          />
          <div className="markets">
            {markets.map((market) => (
              <div key={market.code} className="market">
                <div className="market__top">
                  <span className="market__code">{market.code}</span>
                  <span className="market__eta">{market.eta}</span>
                </div>
                <h3>{market.name}</h3>
                <p className="market__hubs">{market.hubs}</p>
                <p className="market__note">{market.note}</p>
              </div>
            ))}
          </div>
          <div className="markets__foot">
            <p>Outside these markets? We quote worldwide on request.</p>
            <Link to="/contact" className="btn btn--light">
              Get a shipping quote <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      <section className="section cold-band">
        <div className="container cold-band__grid">
          <Reveal className="cold-band__media">
            <img src={asset(coldRoom.machineImage)} alt="Commercial ice machine in a chilled room" loading="lazy" />
            <div className="cold-band__badge">
              <Snowflake size={18} />
              <span>
                <strong>24/7</strong>
                freeze cycle
              </span>
            </div>
          </Reveal>
          <div className="cold-band__body">
            <p className="eyebrow eyebrow--ice">
              <span className="eyebrow__dot" aria-hidden="true" />
              {coldRoom.eyebrow}
            </p>
            <h2 className="cold-band__title">{coldRoom.title}</h2>
            <p className="cold-band__text">{coldRoom.body}</p>
            <ul className="cold-band__list">
              {coldRoom.products.slice(0, 3).map((item) => (
                <li key={item.id}>
                  <span>
                    {item.name} <small>{item.size}</small>
                  </span>
                  <strong>{price(item.price)}</strong>
                </li>
              ))}
            </ul>
            <div className="cold-band__ctas">
              <Link to="/cold-room" className="btn btn--ice">
                Order ice <ArrowRight size={16} />
              </Link>
              <Link to="/cold-room#rentals" className="btn btn--ice-ghost">
                Rent a machine <ArrowUpRight size={16} />
              </Link>
            </div>
            <p className="cold-band__foot">{coldRoom.notes[0]}</p>
          </div>
        </div>
      </section>

      <section className="section container">
        <SectionHead
          eyebrow="The difference"
          title="Fussy where"
          accent="it matters."
          body="Food travelling 6,000 km has no room for guesswork. These are the checks we do not skip."
        />
        <div className="features">
          {features.map((feature, index) => {
            const Icon = FEATURE_ICONS[index % FEATURE_ICONS.length]
            return (
              <Reveal key={feature.title} className="feature" delay={index * 70}>
                <Icon size={24} />
                <h3>{feature.title}</h3>
                <p>{feature.body}</p>
              </Reveal>
            )
          })}
        </div>
      </section>

      <section className="section section--paper">
        <div className="container section-split">
          <div>
            <SectionHead
              eyebrow="Questions, answered"
              title="Before you"
              accent="send the list."
              body="The things customers ask most, answered plainly. The full set lives on the shipping page."
            />
            <Link to="/shipping#faq" className="text-link">
              All shipping answers <ArrowRight size={16} />
            </Link>
          </div>
          <Accordion items={logistics.faqs.slice(0, 4)} />
        </div>
      </section>

      <section className="section about-band">
        <div className="container about-band__inner">
          <Reveal>
            <p className="eyebrow">
              <span className="eyebrow__dot" aria-hidden="true" />
              Who we are
            </p>
            <h2>{about.title}</h2>
            <p className="about-band__body">{about.body}</p>
            <ul className="about-band__points">
              {about.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            <div className="about-band__ctas">
              <Link to="/contact" className="btn btn--primary">
                Talk to us <ArrowRight size={16} />
              </Link>
              {content.contact.whatsapp ? (
                <a
                  className="btn btn--ghost"
                  href={waHref(content.contact.whatsapp, 'Hello The Needful, I have a question.')}
                  target="_blank"
                  rel="noreferrer"
                >
                  <WhatsApp size={17} /> WhatsApp us
                </a>
              ) : (
                <Link to="/contact" className="btn btn--ghost">
                  <WhatsApp size={17} /> WhatsApp us
                </Link>
              )}
            </div>
          </Reveal>
        </div>
      </section>
    </>
  )
}
