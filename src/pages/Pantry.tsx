import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import { PageHero } from '../components/ui'
import { ArrowRight, Search } from '../components/Icons'
import { useSite } from '../lib/store'

type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'name'

const SORT_LABELS: Record<SortKey, string> = {
  featured: 'Featured first',
  'price-asc': 'Price: low to high',
  'price-desc': 'Price: high to low',
  name: 'Name: A–Z',
}

export default function Pantry() {
  const { content } = useSite()
  const [category, setCategory] = useState('all')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<SortKey>('featured')

  const categories = useMemo(
    () => content.categories.filter((item) => content.products.some((product) => product.category === item.id)),
    [content],
  )

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase()
    const filtered = content.products.filter((product) => {
      if (category !== 'all' && product.category !== category) return false
      if (!needle) return true
      return [product.name, product.blurb, product.unit, ...product.tags].join(' ').toLowerCase().includes(needle)
    })
    return [...filtered].sort((a, b) => {
      if (sort === 'price-asc') return a.price - b.price
      if (sort === 'price-desc') return b.price - a.price
      if (sort === 'name') return a.name.localeCompare(b.name)
      return (
        Number(Boolean(b.featured)) - Number(Boolean(a.featured)) ||
        Number(b.available) - Number(a.available) ||
        a.name.localeCompare(b.name)
      )
    })
  }, [content.products, category, query, sort])

  return (
    <>
      <PageHero
        eyebrow="The Pantry · Export catalogue"
        title="Real staples,"
        accent="sealed for the journey."
        body="Priced per pack in your chosen currency. Add lines to your quote list and we confirm the packed weight, freight and delivery window before you pay."
        meta={
          <>
            <span>{content.products.length} lines</span>
            <span>{categories.length} categories</span>
            <span>UK · US · CA delivery</span>
            <span>Quotes from 5 kg</span>
          </>
        }
      />

      <section className="section container pantry">
        <div className="pantry__toolbar">
          <div className="chips" role="group" aria-label="Filter by category">
            <button
              type="button"
              className={`chip ${category === 'all' ? 'is-active' : ''}`}
              onClick={() => setCategory('all')}
            >
              All lines
            </button>
            {categories.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`chip ${category === item.id ? 'is-active' : ''}`}
                onClick={() => setCategory(item.id)}
              >
                {item.name}
              </button>
            ))}
          </div>

          <div className="pantry__controls">
            <label className="search">
              <Search size={17} />
              <span className="sr-only">Search the pantry</span>
              <input
                type="search"
                placeholder="Search rice, peppers, egusi…"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </label>
            <label className="select">
              <span className="sr-only">Sort lines</span>
              <select value={sort} onChange={(event) => setSort(event.target.value as SortKey)}>
                {(Object.keys(SORT_LABELS) as SortKey[]).map((key) => (
                  <option key={key} value={key}>
                    {SORT_LABELS[key]}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <p className="pantry__count" role="status">
          {visible.length} line{visible.length === 1 ? '' : 's'}
          {category !== 'all' && categories.find((item) => item.id === category)
            ? ` in ${categories.find((item) => item.id === category)?.name}`
            : ''}
          {query.trim() ? ` matching “${query.trim()}”` : ''}
        </p>

        {visible.length === 0 ? (
          <div className="empty">
            <h3>No lines match that search.</h3>
            <p>Try a shorter search, or clear the filters and browse everything.</p>
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => {
                setQuery('')
                setCategory('all')
              }}
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="product-grid">
            {visible.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      <section className="section section--paper">
        <div className="container pantry__foot">
          <div>
            <p className="eyebrow">
              <span className="eyebrow__dot" aria-hidden="true" />
              Can't see it?
            </p>
            <h2>If your mother cooks with it, we can probably ship it.</h2>
            <p>
              The catalogue covers the classics, but requests are normal. Send the item, the brand if you know it, and
              the destination — we will source it or tell you honestly why it cannot travel.
            </p>
          </div>
          <Link to="/contact" className="btn btn--primary">
            Request a line <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </>
  )
}
