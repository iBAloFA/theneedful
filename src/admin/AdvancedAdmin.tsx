import { useState } from 'react'
import { useAdmin } from './AdminContext'
import { errorMessage } from './utils'
import { Plus, Refresh } from '../components/Icons'
import type { SiteContent } from '../lib/types'

export default function AdvancedAdmin() {
  const { draft, setDraft, notify } = useAdmin()
  const [text, setText] = useState(() => JSON.stringify(draft, null, 2))
  const [error, setError] = useState('')

  function apply() {
    try {
      const parsed = JSON.parse(text) as SiteContent
      if (!parsed || typeof parsed !== 'object') throw new Error('The JSON must be an object.')
      if (!parsed.brand || !parsed.hero || !parsed.coldRoom) throw new Error('Missing brand, hero or coldRoom.')
      if (!Array.isArray(parsed.products) || !Array.isArray(parsed.rentals)) {
        throw new Error('products and rentals must be arrays.')
      }
      setDraft(() => parsed)
      setError('')
      notify('JSON applied to the draft — publish to go live')
    } catch (cause) {
      setError(errorMessage(cause))
    }
  }

  function reload() {
    setText(JSON.stringify(draft, null, 2))
    setError('')
  }

  function download() {
    const blob = new Blob([text], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'the-needful-content.json'
    anchor.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="admin-stack">
      <section className="panel">
        <header className="panel__head">
          <div>
            <h3>Raw content JSON</h3>
            <p>
              Full control over every section. Apply it to the draft, then publish. Invalid JSON is rejected before it
              reaches the live site.
            </p>
          </div>
          <div className="panel__actions">
            <button type="button" className="btn btn--sm btn--quiet" onClick={reload}>
              <Refresh size={14} /> Reload from draft
            </button>
            <button type="button" className="btn btn--sm btn--quiet" onClick={download}>
              Download
            </button>
            <button type="button" className="btn btn--sm btn--primary" onClick={apply}>
              <Plus size={14} /> Apply to draft
            </button>
          </div>
        </header>
        <div className="panel__body">
          <textarea
            className="json-editor"
            value={text}
            onChange={(event) => setText(event.target.value)}
            spellCheck={false}
            aria-label="Content JSON"
          />
          {error && <p className="admin-error">{error}</p>}
          <p className="admin-note">
            Sections: brand, contact, currencies, hero, stats, features, categories, products, coldRoom, rentals,
            markets, logistics, about. This file is published to <code>public/data/content.json</code>.
          </p>
        </div>
      </section>
    </div>
  )
}
