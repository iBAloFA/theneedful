import { useAdmin } from './AdminContext'
import { ImageField, NumberField, Panel, StringList, TextAreaField, TextField } from './fields'
import { Plus, Trash } from '../components/Icons'

export default function SiteAdmin() {
  const { draft, setDraft } = useAdmin()
  const { brand, contact, hero, currencies, stats, features, about } = draft

  const patchBrand = (partial: Partial<typeof brand>) =>
    setDraft((current) => ({ ...current, brand: { ...current.brand, ...partial } }))
  const patchContact = (partial: Partial<typeof contact>) =>
    setDraft((current) => ({ ...current, contact: { ...current.contact, ...partial } }))
  const patchHero = (partial: Partial<typeof hero>) =>
    setDraft((current) => ({ ...current, hero: { ...current.hero, ...partial } }))
  const patchAbout = (partial: Partial<typeof about>) =>
    setDraft((current) => ({ ...current, about: { ...current.about, ...partial } }))

  return (
    <div className="admin-stack">
      <Panel title="Brand" description="The name and promise used across the site, footer and quote messages.">
        <div className="grid-2">
          <TextField label="Brand name" value={brand.name} onChange={(name) => patchBrand({ name })} />
          <TextField label="Tagline" value={brand.tagline} onChange={(tagline) => patchBrand({ tagline })} />
        </div>
        <div className="grid-2">
          <TextField
            label="Legal name"
            value={brand.legalName}
            onChange={(legalName) => patchBrand({ legalName })}
          />
          <TextField
            label="Short description"
            value={brand.description}
            onChange={(description) => patchBrand({ description })}
            hint="Used in the footer and social previews."
          />
        </div>
        <TextAreaField
          label="Announcement bar"
          value={draft.announcement}
          rows={2}
          onChange={(announcement) => setDraft((current) => ({ ...current, announcement }))}
          hint="Scrolls across the top of the site. Leave empty to hide it."
        />
      </Panel>

      <Panel
        title="Contact & order channels"
        description="These numbers power every WhatsApp and email button. WhatsApp must be digits only, with country code."
      >
        <div className="grid-2">
          <TextField
            label="WhatsApp number"
            value={contact.whatsapp}
            onChange={(whatsapp) => patchContact({ whatsapp: whatsapp.replace(/\D/g, '') })}
            placeholder="2348012345678"
            hint="Example: 234 801 234 5678 becomes 2348012345678. Spaces are stripped for you. Until set, buttons open the WhatsApp share picker."
            mono
          />
          <TextField
            label="Phone"
            value={contact.phone}
            onChange={(phone) => patchContact({ phone })}
            placeholder="+234 801 234 5678"
          />
        </div>
        <div className="grid-2">
          <TextField
            label="Email"
            value={contact.email}
            onChange={(email) => patchContact({ email })}
            placeholder="orders@yourdomain.com"
            type="email"
          />
          <TextField
            label="Instagram URL"
            value={contact.instagram}
            onChange={(instagram) => patchContact({ instagram })}
            placeholder="https://instagram.com/…"
          />
        </div>
        <div className="grid-2">
          <TextField
            label="Address / hub"
            value={contact.address}
            onChange={(address) => patchContact({ address })}
          />
          <TextField label="Hours" value={contact.hours} onChange={(hours) => patchContact({ hours })} />
        </div>
      </Panel>

      <Panel
        title="Currency display"
        description="Catalogue prices are entered in Naira — that is the base amount locals see. These rates convert them for display in GBP, USD and CAD."
      >
        <div className="grid-4">
          <TextField label="Base currency" value="NGN (₦)" onChange={() => undefined} />
          <NumberField
            label="Naira per £1"
            value={currencies.rates.GBP}
            step={0.01}
            min={1}
            onChange={(rate) =>
              setDraft((current) => ({
                ...current,
                currencies: { ...current.currencies, rates: { ...current.currencies.rates, GBP: Math.max(1, rate) } },
              }))
            }
          />
          <NumberField
            label="Naira per $1"
            value={currencies.rates.USD}
            step={0.01}
            min={1}
            onChange={(rate) =>
              setDraft((current) => ({
                ...current,
                currencies: { ...current.currencies, rates: { ...current.currencies.rates, USD: Math.max(1, rate) } },
              }))
            }
          />
          <NumberField
            label="Naira per C$1"
            value={currencies.rates.CAD}
            step={0.01}
            min={1}
            onChange={(rate) =>
              setDraft((current) => ({
                ...current,
                currencies: { ...current.currencies, rates: { ...current.currencies.rates, CAD: Math.max(1, rate) } },
              }))
            }
          />
        </div>
      </Panel>

      <Panel title="Homepage hero" description="The first screen. Keep the title short and let the image do the work.">
        <div className="grid-2">
          <TextField label="Eyebrow" value={hero.eyebrow} onChange={(eyebrow) => patchHero({ eyebrow })} />
          <TextField
            label="Image caption"
            value={hero.imageCaption}
            onChange={(imageCaption) => patchHero({ imageCaption })}
          />
        </div>
        <div className="grid-2">
          <TextField label="Title" value={hero.title} onChange={(title) => patchHero({ title })} />
          <TextField
            label="Accent title (italic line)"
            value={hero.accent}
            onChange={(accent) => patchHero({ accent })}
          />
        </div>
        <TextAreaField label="Body" value={hero.body} rows={3} onChange={(body) => patchHero({ body })} />
        <ImageField
          label="Hero image"
          value={hero.image}
          onChange={(image) => patchHero({ image })}
          hint="Recommended 16:9 or wider. Uploads are compressed and committed automatically."
        />
      </Panel>

      <Panel
        title="Key numbers"
        description="The four figures under the hero. Keep them factual."
        actions={
          <button
            type="button"
            className="btn btn--sm btn--quiet"
            onClick={() =>
              setDraft((current) => ({ ...current, stats: [...current.stats, { value: '', label: '' }] }))
            }
          >
            <Plus size={14} /> Add figure
          </button>
        }
      >
        <div className="repeat-list">
          {stats.map((stat, index) => (
            <div key={index} className="repeat-row">
              <TextField
                label={`Figure ${index + 1}`}
                value={stat.value}
                onChange={(value) =>
                  setDraft((current) => ({
                    ...current,
                    stats: current.stats.map((entry, i) => (i === index ? { ...entry, value } : entry)),
                  }))
                }
              />
              <TextField
                label="Label"
                value={stat.label}
                onChange={(label) =>
                  setDraft((current) => ({
                    ...current,
                    stats: current.stats.map((entry, i) => (i === index ? { ...entry, label } : entry)),
                  }))
                }
              />
              <button
                type="button"
                className="icon-btn icon-btn--danger repeat-row__remove"
                aria-label={`Remove figure ${index + 1}`}
                onClick={() =>
                  setDraft((current) => ({ ...current, stats: current.stats.filter((_, i) => i !== index) }))
                }
              >
                <Trash size={15} />
              </button>
            </div>
          ))}
        </div>
      </Panel>

      <Panel
        title="Why choose us"
        description="Four short claims shown on the homepage."
        actions={
          <button
            type="button"
            className="btn btn--sm btn--quiet"
            onClick={() =>
              setDraft((current) => ({ ...current, features: [...current.features, { title: '', body: '' }] }))
            }
          >
            <Plus size={14} /> Add claim
          </button>
        }
      >
        <div className="repeat-list">
          {features.map((feature, index) => (
            <div key={index} className="repeat-block">
              <div className="repeat-block__head">
                <span>Claim {index + 1}</span>
                <button
                  type="button"
                  className="icon-btn icon-btn--danger"
                  aria-label={`Remove claim ${index + 1}`}
                  onClick={() =>
                    setDraft((current) => ({
                      ...current,
                      features: current.features.filter((_, i) => i !== index),
                    }))
                  }
                >
                  <Trash size={15} />
                </button>
              </div>
              <TextField
                label="Title"
                value={feature.title}
                onChange={(title) =>
                  setDraft((current) => ({
                    ...current,
                    features: current.features.map((entry, i) => (i === index ? { ...entry, title } : entry)),
                  }))
                }
              />
              <TextAreaField
                label="Body"
                value={feature.body}
                rows={3}
                onChange={(body) =>
                  setDraft((current) => ({
                    ...current,
                    features: current.features.map((entry, i) => (i === index ? { ...entry, body } : entry)),
                  }))
                }
              />
            </div>
          ))}
        </div>
      </Panel>

      <Panel title="About" description="The story block on the homepage and contact page.">
        <TextField label="Heading" value={about.title} onChange={(title) => patchAbout({ title })} />
        <TextAreaField label="Body" value={about.body} rows={5} onChange={(body) => patchAbout({ body })} />
        <StringList
          label="Proof points"
          items={about.points}
          onChange={(points) => patchAbout({ points })}
          hint="Short lines shown with a tick beside them."
        />
      </Panel>
    </div>
  )
}
