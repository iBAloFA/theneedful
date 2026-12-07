import { useAdmin } from './AdminContext'
import { NumberField, Panel, StringList, TextField, Toggle } from './fields'
import { uid } from './utils'
import { Plus, Trash } from '../components/Icons'
import type { Rental } from '../lib/types'

export default function RentalsAdmin() {
  const { draft, setDraft, notify } = useAdmin()
  const rentals = draft.rentals
  const ids = rentals.map((rental) => rental.id)

  const patchRental = (id: string, partial: Partial<Rental>) =>
    setDraft((current) => ({
      ...current,
      rentals: current.rentals.map((rental) => (rental.id === id ? { ...rental, ...partial } : rental)),
    }))

  function addRental() {
    const rental: Rental = {
      id: uid('new-machine', ids),
      name: 'New ice machine',
      output: '50 kg / 24h',
      power: '220–240 V',
      storage: '20 kg bin',
      daily: 0,
      weekly: 0,
      monthly: 0,
      deposit: 0,
      includes: ['Delivery & installation', 'Deep-clean before handover'],
      available: true,
    }
    setDraft((current) => ({ ...current, rentals: [rental, ...current.rentals] }))
    notify('Machine added to the draft')
  }

  function removeRental(rental: Rental) {
    if (!window.confirm(`Delete “${rental.name}” from rental inventory?`)) return
    setDraft((current) => ({ ...current, rentals: current.rentals.filter((item) => item.id !== rental.id) }))
  }

  return (
    <div className="admin-stack">
      <Panel
        title="Ice cube machine rentals"
        description="Each card appears on the Cold Room page with a WhatsApp request button."
        actions={
          <button type="button" className="btn btn--sm btn--primary" onClick={addRental}>
            <Plus size={14} /> Add machine
          </button>
        }
      >
        <div className="repeat-list">
          {rentals.map((rental) => (
            <div key={rental.id} className="repeat-block">
              <div className="repeat-block__head">
                <span className="is-mono">{rental.id}</span>
                <div className="repeat-block__tools">
                  <Toggle
                    label="Available"
                    checked={rental.available}
                    onChange={(available) => patchRental(rental.id, { available })}
                  />
                  <button
                    type="button"
                    className="icon-btn icon-btn--danger"
                    aria-label={`Delete ${rental.name}`}
                    onClick={() => removeRental(rental)}
                  >
                    <Trash size={16} />
                  </button>
                </div>
              </div>
              <div className="grid-2">
                <TextField
                  label="Machine name"
                  value={rental.name}
                  onChange={(name) => patchRental(rental.id, { name })}
                />
                <TextField
                  label="Output"
                  value={rental.output}
                  onChange={(output) => patchRental(rental.id, { output })}
                  hint="e.g. 80 kg / 24h"
                />
              </div>
              <div className="grid-2">
                <TextField
                  label="Power"
                  value={rental.power}
                  onChange={(power) => patchRental(rental.id, { power })}
                />
                <TextField
                  label="Storage"
                  value={rental.storage}
                  onChange={(storage) => patchRental(rental.id, { storage })}
                  hint="e.g. 25 kg bin"
                />
              </div>
              <div className="grid-4">
                <NumberField
                  label="Daily (₦)"
                  value={rental.daily}
                  step={100}
                  onChange={(daily) => patchRental(rental.id, { daily })}
                />
                <NumberField
                  label="Weekly (₦)"
                  value={rental.weekly}
                  step={100}
                  onChange={(weekly) => patchRental(rental.id, { weekly })}
                />
                <NumberField
                  label="Monthly (₦)"
                  value={rental.monthly}
                  step={100}
                  onChange={(monthly) => patchRental(rental.id, { monthly })}
                />
                <NumberField
                  label="Deposit (₦)"
                  value={rental.deposit}
                  step={100}
                  onChange={(deposit) => patchRental(rental.id, { deposit })}
                />
              </div>
              <StringList
                label="What is included"
                items={rental.includes}
                onChange={(includes) => patchRental(rental.id, { includes })}
                hint="Shown as ticked lines on the rental card."
              />
            </div>
          ))}
          {rentals.length === 0 && <p className="admin-note">No machines yet — add one above.</p>}
        </div>
      </Panel>
    </div>
  )
}
