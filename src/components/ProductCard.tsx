import { Link } from 'react-router-dom'
import { asset, formatWeight } from '../lib/format'
import { useSite } from '../lib/store'
import type { Product } from '../lib/types'
import { Plus } from './Icons'

export default function ProductCard({ product }: { product: Product }) {
  const { content, price, addToCart } = useSite()
  const category = content.categories.find((item) => item.id === product.category)
  const image = product.image || category?.image || 'images/hero-pantry.webp'

  return (
    <article className={`product-card ${product.available ? '' : 'is-soldout'}`}>
      <Link to={`/pantry/${product.id}`} className="product-card__media" aria-label={`View ${product.name}`}>
        <img src={asset(image)} alt={product.name} loading="lazy" />
        {category && <span className="product-card__cat">{category.name}</span>}
        {!product.available && <span className="product-card__flag">Sold out</span>}
        {product.available && product.badge && <span className="product-card__badge">{product.badge}</span>}
      </Link>
      <div className="product-card__body">
        <div className="product-card__meta">
          <span>{product.unit}</span>
          <span>{formatWeight(product.weightKg)}</span>
        </div>
        <h3>
          <Link to={`/pantry/${product.id}`}>{product.name}</Link>
        </h3>
        <p className="product-card__blurb">{product.blurb}</p>
        <div className="product-card__foot">
          <span className="product-card__price">{price(product.price)}</span>
          <button
            type="button"
            className="btn btn--add"
            disabled={!product.available}
            onClick={() => addToCart(product.id)}
          >
            <Plus size={16} />
            {product.available ? 'Add' : 'Sold out'}
          </button>
        </div>
      </div>
    </article>
  )
}
