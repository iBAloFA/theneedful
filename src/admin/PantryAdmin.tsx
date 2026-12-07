import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAdmin } from './AdminContext'
import { ImageField, NumberField, Panel, SelectField, TextAreaField, TextField, Toggle } from './fields'
import { uid } from './utils'
import { Plus, Search, Trash } from '../components/Icons'
import { asset, formatWeight } from '../lib/format'
import type { Product } from '../lib/types'

export default function PantryAdmin() {
  const { draft, setDraft, notify } = useAdmin()
  const [selectedId, setSelectedId] = useState<string | null>(draft.products[0]?.id ?? null)
  const [query, setQuery] = useState('')

  const products = useMemo(
    () =>
      draft.products.filter((product) =>
        `${product.name} ${product.unit} ${product.category}`.toLowerCase().includes(query.trim().toLowerCase()),
      ),
    [draft.products, query],
  )

  const selected = draft.products.find((product) => product.id === selectedId) || null
  const categoryOptions = draft.categories.map((category) => ({ value: category.id, label: category.name }))

  function patchSelected(partial: Partial<Product>) {
    if (!selected) return
    setDraft((current) => ({
      ...current,
      products: current.products.map((product) =>
        product.id === selected.id ? { ...product, ...partial } : product,
      ),
    }))
  }

  function addProduct() {
    const ids = draft.products.map((product) => product.id)
    const id = uid('new-pantry-line', ids)
    const product: Product = {
      id,
      name: 'New pantry line',
      category: draft.categories[0]?.id ?? 'grains',
      unit: '1 kg bag',
      weightKg: 1,
      price: 0,
      blurb: 'One short line for the product card.',
      description: 'A fuller description for the product page.',
      tags: [],
      available: true,
      featured: false,
    }
    setDraft((current) => ({ ...current, products: [product, ...current.products] }))
    setSelectedId(id)
    setQuery('')
    notify('New line added to the draft')
  }

  function duplicateProduct() {
    if (!selected) return
    const ids = draft.products.map((product) => product.id)
    const id = uid(`${selected.id}-copy`, ids)
    const copy: Product = { ...selected, id, name: `${selected.name} (copy)`, featured: false }
    setDraft((current) => ({ ...current, products: [copy, ...current.products] }))
    setSelectedId(id)
    notify('Line duplicated')
  }

  function removeProduct() {
    if (!selected) return
    if (!window.confirm(`Delete “${selected.name}” from the inventory? This only affects the draft until you publish.`)) {
      return
    }
    const remaining = draft.products.filter((product) => product.id !== selected.id)
    setDraft((current) => ({ ...current, products: remaining }))
    setSelectedId(remaining[0]?.id ?? null)
    notify('Line removed from the draft')
  }

  const category = draft.categories.find((item) => item.id === selected?.category)
  const previewImage = selected ? selected.image || category?.image || draft.hero.image : ''

  return (
    <div className="inventory">
      <div className="inventory__list">
        <div className="inventory__list-head">
          <label className="search search--sm">
            <Search size={15} />
            <span className="sr-only">Search inventory</span>
            <input
              type="search"
              placeholder="Search lines…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          <button type="button" className="btn btn--sm btn--primary" onClick={addProduct}>
            <Plus size={15} /> New
          </button>
        </div>
        <p className="inventory__count">
          {products.length} of {draft.products.length} lines
        </p>
        <div className="inventory__rows">
          {products.map((product) => {
            const cat = draft.categories.find((item) => item.id === product.category)
            return (
              <button
                key={product.id}
                type="button"
                className={`inventory-row ${product.id === selectedId ? 'is-active' : ''}`}
                onClick={() => setSelectedId(product.id)}
              >
                <img src={asset(product.image || cat?.image || draft.hero.image)} alt="" loading="lazy" />
                <span className="inventory-row__main">
                  <strong>{product.name}</strong>
                  <small>
                    {product.unit} · {formatWeight(product.weightKg)}
                  </small>
                </span>
                <span className="inventory-row__side">
                  <strong>₦{Math.round(product.price).toLocaleString('en-NG')}</strong>
                  <small className={product.available ? 'is-ok' : 'is-out'}>
                    {product.available ? 'Live' : 'Sold out'}
                  </small>
                </span>
              </button>
            )
          })}
          {products.length === 0 && <p className="inventory__empty">No lines match that search.</p>}
        </div>
      </div>

      <div className="inventory__editor">
        {!selected ? (
          <div className="panel panel--empty">
            <h3>Select a line</h3>
            <p>Choose a pantry line on the left to edit it, or create a new one.</p>
            <button type="button" className="btn btn--primary" onClick={addProduct}>
              <Plus size={15} /> New pantry line
            </button>
          </div>
        ) : (
          <div className="admin-stack">
            <Panel
              title={selected.name}
              description={`ID: ${selected.id} · updates go live only when you publish.`}
              actions={
                <>
                  <Link
                    to={`/pantry/${selected.id}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn--sm btn--quiet"
                  >
                    Preview
                  </Link>
                  <button type="button" className="btn btn--sm btn--quiet" onClick={duplicateProduct}>
                    Duplicate
                  </button>
                  <button type="button" className="icon-btn icon-btn--danger" onClick={removeProduct} aria-label="Delete line">
                    <Trash size={16} />
                  </button>
                </>
              }
            >
              <div className="grid-2">
                <TextField
                  label="Name"
                  value={selected.name}
                  onChange={(name) => patchSelected({ name })}
                  hint="Changing the name does not change the URL."
                />
                <SelectField
                  label="Category"
                  value={selected.category}
                  onChange={(value) => patchSelected({ category: value })}
                  options={categoryOptions}
                />
              </div>
              <div className="grid-3">
                <TextField label="Pack / unit" value={selected.unit} onChange={(unit) => patchSelected({ unit })} />
                <NumberField
                  label="Packed weight (kg)"
                  value={selected.weightKg}
                  step={0.05}
                  onChange={(weightKg) => patchSelected({ weightKg })}
                  hint="Used to estimate freight."
                />
                <NumberField
                  label="Price (₦)"
                  value={selected.price}
                  step={100}
                  onChange={(price) => patchSelected({ price })}
                />
              </div>
              <TextAreaField
                label="Card blurb"
                value={selected.blurb}
                rows={2}
                onChange={(blurb) => patchSelected({ blurb })}
                hint="Kept short — one or two lines on the product card."
              />
              <TextAreaField
                label="Full description"
                value={selected.description}
                rows={5}
                onChange={(description) => patchSelected({ description })}
              />
              <div className="grid-2">
                <TextField
                  label="Badge"
                  value={selected.badge || ''}
                  onChange={(badge) => patchSelected({ badge })}
                  hint="Optional. e.g. Best seller, New harvest."
                />
                <TextField
                  label="Tags"
                  value={selected.tags.join(', ')}
                  onChange={(value) =>
                    patchSelected({
                      tags: value
                        .split(',')
                        .map((tag) => tag.trim())
                        .filter(Boolean),
                    })
                  }
                  hint="Comma separated."
                />
              </div>
              <div className="toggle-row">
                <Toggle
                  label="Available"
                  checked={selected.available}
                  onChange={(available) => patchSelected({ available })}
                  hint="Off shows Sold out and disables adding to the list."
                />
                <Toggle
                  label="Featured on homepage"
                  checked={Boolean(selected.featured)}
                  onChange={(featured) => patchSelected({ featured })}
                  hint="Pick about four lines."
                />
              </div>
              <ImageField
                label="Product image"
                value={selected.image || ''}
                onChange={(image) => patchSelected({ image })}
                hint={`Empty uses the category image${category ? ` (${category.name})` : ''}.`}
              />
              <div className="image-echo">
                <img src={asset(previewImage)} alt="" />
                <span>Storefront preview</span>
              </div>
            </Panel>
            <p className="admin-note">
              Tip: keep IDs stable after launch — links and QR codes may point at them. Duplicate instead of renaming when
              you need a new variation.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
