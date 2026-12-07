import { useAdmin } from './AdminContext'
import { Panel, StringList, TextAreaField, TextField } from './fields'
import { Plus, Trash } from '../components/Icons'

export default function LogisticsAdmin() {
  const { draft, setDraft } = useAdmin()
  const { logistics, markets } = draft

  const patchLogistics = (partial: Partial<typeof logistics>) =>
    setDraft((current) => ({ ...current, logistics: { ...current.logistics, ...partial } }))

  return (
    <div className="admin-stack">
      <Panel
        title="How it travels"
        description="The numbered process shown on the homepage and shipping page."
        actions={
          <button
            type="button"
            className="btn btn--sm btn--quiet"
            onClick={() => patchLogistics({ steps: [...logistics.steps, { title: '', body: '' }] })}
          >
            <Plus size={14} /> Add step
          </button>
        }
      >
        <div className="repeat-list">
          {logistics.steps.map((step, index) => (
            <div key={index} className="repeat-block">
              <div className="repeat-block__head">
                <span>Step {index + 1}</span>
                <button
                  type="button"
                  className="icon-btn icon-btn--danger"
                  aria-label={`Remove step ${index + 1}`}
                  onClick={() =>
                    patchLogistics({ steps: logistics.steps.filter((_, i) => i !== index) })
                  }
                >
                  <Trash size={15} />
                </button>
              </div>
              <TextField
                label="Title"
                value={step.title}
                onChange={(title) =>
                  patchLogistics({
                    steps: logistics.steps.map((entry, i) => (i === index ? { ...entry, title } : entry)),
                  })
                }
              />
              <TextAreaField
                label="Body"
                value={step.body}
                rows={3}
                onChange={(body) =>
                  patchLogistics({
                    steps: logistics.steps.map((entry, i) => (i === index ? { ...entry, body } : entry)),
                  })
                }
              />
            </div>
          ))}
        </div>
      </Panel>

      <Panel
        title="Delivery markets"
        description="Destination cards and the shipping route table."
        actions={
          <button
            type="button"
            className="btn btn--sm btn--quiet"
            onClick={() =>
              setDraft((current) => ({
                ...current,
                markets: [
                  ...current.markets,
                  { code: 'GB', name: 'New market', eta: '', hubs: '', note: '' },
                ],
              }))
            }
          >
            <Plus size={14} /> Add market
          </button>
        }
      >
        <div className="repeat-list">
          {markets.map((market, index) => (
            <div key={index} className="repeat-block">
              <div className="repeat-block__head">
                <span className="is-mono">{market.code || 'NEW'}</span>
                <button
                  type="button"
                  className="icon-btn icon-btn--danger"
                  aria-label={`Remove market ${index + 1}`}
                  onClick={() =>
                    setDraft((current) => ({
                      ...current,
                      markets: current.markets.filter((_, i) => i !== index),
                    }))
                  }
                >
                  <Trash size={15} />
                </button>
              </div>
              <div className="grid-3">
                <TextField
                  label="Code"
                  value={market.code}
                  onChange={(code) =>
                    setDraft((current) => ({
                      ...current,
                      markets: current.markets.map((entry, i) => (i === index ? { ...entry, code } : entry)),
                    }))
                  }
                  hint="e.g. GB, US, CA"
                />
                <TextField
                  label="Market name"
                  value={market.name}
                  onChange={(name) =>
                    setDraft((current) => ({
                      ...current,
                      markets: current.markets.map((entry, i) => (i === index ? { ...entry, name } : entry)),
                    }))
                  }
                />
                <TextField
                  label="Transit"
                  value={market.eta}
                  onChange={(eta) =>
                    setDraft((current) => ({
                      ...current,
                      markets: current.markets.map((entry, i) => (i === index ? { ...entry, eta } : entry)),
                    }))
                  }
                  hint="e.g. 4–6 days"
                />
              </div>
              <TextField
                label="Delivery hubs"
                value={market.hubs}
                onChange={(hubs) =>
                  setDraft((current) => ({
                    ...current,
                    markets: current.markets.map((entry, i) => (i === index ? { ...entry, hubs } : entry)),
                  }))
                }
              />
              <TextField
                label="Note"
                value={market.note}
                onChange={(note) =>
                  setDraft((current) => ({
                    ...current,
                    markets: current.markets.map((entry, i) => (i === index ? { ...entry, note } : entry)),
                  }))
                }
              />
            </div>
          ))}
        </div>
      </Panel>

      <Panel
        title="FAQ"
        description="Answered questions shown on the homepage and shipping pages."
        actions={
          <button
            type="button"
            className="btn btn--sm btn--quiet"
            onClick={() => patchLogistics({ faqs: [...logistics.faqs, { q: '', a: '' }] })}
          >
            <Plus size={14} /> Add question
          </button>
        }
      >
        <div className="repeat-list">
          {logistics.faqs.map((faq, index) => (
            <div key={index} className="repeat-block">
              <div className="repeat-block__head">
                <span>Question {index + 1}</span>
                <button
                  type="button"
                  className="icon-btn icon-btn--danger"
                  aria-label={`Remove question ${index + 1}`}
                  onClick={() => patchLogistics({ faqs: logistics.faqs.filter((_, i) => i !== index) })}
                >
                  <Trash size={15} />
                </button>
              </div>
              <TextField
                label="Question"
                value={faq.q}
                onChange={(q) =>
                  patchLogistics({
                    faqs: logistics.faqs.map((entry, i) => (i === index ? { ...entry, q } : entry)),
                  })
                }
              />
              <TextAreaField
                label="Answer"
                value={faq.a}
                rows={3}
                onChange={(a) =>
                  patchLogistics({
                    faqs: logistics.faqs.map((entry, i) => (i === index ? { ...entry, a } : entry)),
                  })
                }
              />
            </div>
          ))}
        </div>
      </Panel>

      <Panel title="Packing" description="What is in the box — shown as a checklist.">
        <StringList
          label="Packing methods"
          items={logistics.packaging}
          onChange={(packaging) => patchLogistics({ packaging })}
        />
      </Panel>

      <Panel title="Restrictions" description="What cannot travel and why. Being explicit builds trust.">
        <StringList
          label="Restrictions"
          items={logistics.restrictions}
          onChange={(restrictions) => patchLogistics({ restrictions })}
        />
      </Panel>
    </div>
  )
}
