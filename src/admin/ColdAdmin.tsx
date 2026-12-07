import { useAdmin } from './AdminContext'
import { ImageField, NumberField, Panel, StringList, TextAreaField, TextField, Toggle } from './fields'
import { uid } from './utils'
import { Plus, Trash } from '../components/Icons'
import type { IceProduct } from '../lib/types'

export default function ColdAdmin() {
  const { draft, setDraft, notify } = useAdmin()
  const cold = draft.coldRoom
  const productIds = cold.products.map((item) => item.id)

  const patchCold = (partial: Partial<typeof cold>) =>
    setDraft((current) => ({ ...current, coldRoom: { ...current.coldRoom, ...partial } }))
  const patchProduct = (id: string, partial: Partial<IceProduct>) =>
    setDraft((current) => ({
      ...current,
      coldRoom: {
        ...current.coldRoom,
        products: current.coldRoom.products.map((item) => (item.id === id ? { ...item, ...partial } : item)),
      },
    }))

  function addProduct() {
    const id = uid('ice-line', productIds)
    const product: IceProduct = {
      id,
      name: 'New ice product',
      size: '10 kg bag',
      price: 0,
      blurb: 'One short line for the ice order list.',
      available: true,
    }
    patchCold({ products: [product, ...cold.products] })
    notify('Ice line added')
  }

  function removeProduct(id: string, name: string) {
    if (!window.confirm(`Delete “${name}”? This affects the draft until you publish.`)) return
    patchCold({ products: cold.products.filter((item) => item.id !== id) })
  }

  return (
    <div className="admin-stack">
      <Panel title="Cold room copy" description="The intro panel at the top of the Cold Room page.">
        <div className="grid-2">
          <TextField label="Eyebrow" value={cold.eyebrow} onChange={(eyebrow) => patchCold({ eyebrow })} />
          <TextField label="Title" value={cold.title} onChange={(title) => patchCold({ title })} />
        </div>
        <TextAreaField label="Body" value={cold.body} rows={3} onChange={(body) => patchCold({ body })} />
        <div className="grid-2">
          <ImageField label="Ice image" value={cold.image} onChange={(image) => patchCold({ image })} />
          <ImageField
            label="Machine image"
            value={cold.machineImage}
            onChange={(machineImage) => patchCold({ machineImage })}
          />
        </div>
      </Panel>

      <Panel
        title="Ice products"
        description="Bags and blocks sold from the cold room. Prices are in Naira and converted for display."
        actions={
          <button type="button" className="btn btn--sm btn--quiet" onClick={addProduct}>
            <Plus size={14} /> Add ice line
          </button>
        }
      >
        <div className="repeat-list">
          {cold.products.map((product) => (
            <div key={product.id} className="repeat-block">
              <div className="repeat-block__head">
                <span className="is-mono">{product.id}</span>
                <button
                  type="button"
                  className="icon-btn icon-btn--danger"
                  aria-label={`Delete ${product.name}`}
                  onClick={() => removeProduct(product.id, product.name)}
                >
                  <Trash size={15} />
                </button>
              </div>
              <div className="grid-3">
                <TextField label="Name" value={product.name} onChange={(name) => patchProduct(product.id, { name })} />
                <TextField label="Size" value={product.size} onChange={(size) => patchProduct(product.id, { size })} />
                <NumberField
                  label="Price (₦)"
                  value={product.price}
                  step={100}
                  onChange={(price) => patchProduct(product.id, { price })}
                />
              </div>
              <TextAreaField
                label="Description"
                value={product.blurb}
                rows={2}
                onChange={(blurb) => patchProduct(product.id, { blurb })}
              />
              <div className="grid-2">
                <TextField
                  label="Badge"
                  value={product.badge || ''}
                  onChange={(badge) => patchProduct(product.id, { badge })}
                  hint="Optional, e.g. Best seller."
                />
                <Toggle
                  label="Available"
                  checked={product.available}
                  onChange={(available) => patchProduct(product.id, { available })}
                />
              </div>
            </div>
          ))}
          {cold.products.length === 0 && <p className="admin-note">No ice lines yet — add one above.</p>}
        </div>
      </Panel>

      <Panel
        title="Delivery zones"
        description="Shown on the Cold Room page with cut-off notes."
        actions={
          <button
            type="button"
            className="btn btn--sm btn--quiet"
            onClick={() => patchCold({ zones: [...cold.zones, { name: '', eta: 'Same day', note: '' }] })}
          >
            <Plus size={14} /> Add zone
          </button>
        }
      >
        <div className="repeat-list">
          {cold.zones.map((zone, index) => (
            <div key={index} className="repeat-row repeat-row--wide">
              <TextField
                label="Zone"
                value={zone.name}
                onChange={(name) =>
                  patchCold({
                    zones: cold.zones.map((entry, i) => (i === index ? { ...entry, name } : entry)),
                  })
                }
              />
              <TextField
                label="Delivery window"
                value={zone.eta}
                onChange={(eta) =>
                  patchCold({
                    zones: cold.zones.map((entry, i) => (i === index ? { ...entry, eta } : entry)),
                  })
                }
              />
              <TextField
                label="Cut-off note"
                value={zone.note}
                onChange={(note) =>
                  patchCold({
                    zones: cold.zones.map((entry, i) => (i === index ? { ...entry, note } : entry)),
                  })
                }
              />
              <button
                type="button"
                className="icon-btn icon-btn--danger repeat-row__remove"
                aria-label={`Remove zone ${index + 1}`}
                onClick={() => patchCold({ zones: cold.zones.filter((_, i) => i !== index) })}
              >
                <Trash size={15} />
              </button>
            </div>
          ))}
        </div>
      </Panel>

      <Panel title="Notes" description="Short operational notes shown beside the ice order list.">
        <StringList label="Cold room notes" items={cold.notes} onChange={(notes) => patchCold({ notes })} />
      </Panel>
    </div>
  )
}
