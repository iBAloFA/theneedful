import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import { Stepper } from '../components/ui'
import { ArrowLeft, ArrowUpRight, Box, Snowflake, Truck, WhatsApp } from '../components/Icons'
import { asset, formatWeight, waHref } from '../lib/format'
import { useSite } from '../lib/store'

export default function ProductPage() {
  const { id = '' } = useParams()
  return <ProductDetail key={id} id={id} />
}

function ProductDetail({ id }: { id: string }) {
  const { content, price, addToCart } = useSite()
  const [qty, setQty] = useState(1)
  const product = content.products.find((item) => item.id === id)

  useEffect(() => {
    if (product) document.title = `${product.name} — ${content.brand.name}`
    window.scrollTo({ top: 0 })
  }, [product, content.brand.name])

  if (!product) {
    return (
      <section className="section container empty-page">
        <p className="eyebrow">
          <span className="eyebrow__dot" aria-hidden="true" />
          Not in the catalogue
        </p>
        <h1>We could not find that line.</h1>
        <p>It may have been renamed or retired. Browse the pantry, or ask us to source it for you.</p>
        <div className="empty-page__ctas">
          <Link to="/pantry" className="btn btn--primary">
            <ArrowLeft size={16} /> Back to the pantry
          </Link>
          <Link to="/contact" className="btn btn--ghost">
            Ask us to source it
          </Link>
        </div>
      </section>
    )
  }

  const category = content.categories.find((item) => item.id === product.category)
  const image = product.image || category?.image || content.hero.image
  const related = content.products
    .filter((item) => item.id !== product.id && item.available)
    .sort((a, b) => Number(b.category === product.category) - Number(a.category === product.category))
    .slice(0, 3)
  const ask = waHref(
    content.contact.whatsapp,
    `Hello ${content.brand.name}, I have a question about ${product.name} (${product.unit}).`,
  )

  return (
    <>
      <section className="section container product-detail">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/pantry">The pantry</Link>
          <span>/</span>
          <span>{category?.name || 'Line'}</span>
          <span>/</span>
          <span aria-current="page">{product.name}</span>
        </nav>

        <div className="product-detail__grid">
          <div className="product-detail__media">
            <img src={asset(image)} alt={product.name} />
            <div className="product-detail__media-foot">
              <Snowflake size={15} /> Sealed, weighed and photographed before dispatch
            </div>
          </div>

          <div className="product-detail__info">
            <p className="eyebrow">
              <span className="eyebrow__dot" aria-hidden="true" />
              {category?.name || 'The pantry'}
            </p>
            <h1>{product.name}</h1>
            <p className="product-detail__blurb">{product.blurb}</p>

            <div className="product-detail__price">
              <strong>{price(product.price)}</strong>
              <span>per {product.unit}</span>
            </div>

            <dl className="spec-list">
              <div>
                <dt>Packed weight</dt>
                <dd>{formatWeight(product.weightKg)}</dd>
              </div>
              <div>
                <dt>Pack</dt>
                <dd>{product.unit}</dd>
              </div>
              <div>
                <dt>Availability</dt>
                <dd className={product.available ? 'is-ok' : 'is-out'}>
                  {product.available ? 'In stock in Lagos' : 'Sold out'}
                </dd>
              </div>
            </dl>

            <div className="product-detail__buy">
              <Stepper value={qty} onChange={setQty} min={1} label={`Quantity of ${product.name}`} />
              <button
                type="button"
                className="btn btn--primary"
                disabled={!product.available}
                onClick={() => addToCart(product.id, qty)}
              >
                Add {qty} to quote list<span className="btn__price">{price(product.price * qty)}</span>
              </button>
            </div>

            <a className="text-link" href={ask} target="_blank" rel="noreferrer">
              <WhatsApp size={16} /> Ask about this line <ArrowUpRight size={14} />
            </a>

            <p className="product-detail__note">
              Shipping is quoted separately by packed weight and destination. No charge is taken when you add to the
              list.
            </p>

            <div className="product-detail__desc">
              <h2>About this line</h2>
              <p>{product.description}</p>
            </div>

            <ul className="tag-list">
              {product.tags.map((tag) => (
                <li key={tag}>{tag}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="section section--paper">
        <div className="container">
          <div className="ship-strip">
            <div>
              <Truck size={22} />
              <strong>Air freight, tracked</strong>
              <span>UK 4–6 days · US &amp; Canada 5–8 days</span>
            </div>
            <div>
              <Box size={22} />
              <strong>Packed for the journey</strong>
              <span>Sealed liners, padded cartons, weight label</span>
            </div>
            <div>
              <Snowflake size={22} />
              <strong>Cold-chain where it matters</strong>
              <span>Frozen lines vacuum-sealed and insulated</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section container">
        <div className="section-head">
          <div>
            <p className="eyebrow">
              <span className="eyebrow__dot" aria-hidden="true" />
              Keep the list going
            </p>
            <h2 className="section-head__title">
              Pairs well <em>with these.</em>
            </h2>
          </div>
          <Link to="/pantry" className="btn btn--ghost">
            All lines
          </Link>
        </div>
        <div className="product-grid">
          {related.map((item) => (
            <ProductCard key={item.id} product={item} />
          ))}
        </div>
      </section>
    </>
  )
}
