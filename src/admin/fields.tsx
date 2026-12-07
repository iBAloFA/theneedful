import { useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { asset } from '../lib/format'
import { uploadImage } from '../lib/github'
import { useAdmin } from './AdminContext'
import { errorMessage } from './utils'
import { Plus, Trash, Upload } from '../components/Icons'

export function Panel({
  title,
  description,
  children,
  actions,
}: {
  title: string
  description?: string
  children: ReactNode
  actions?: ReactNode
}) {
  return (
    <section className="panel">
      <header className="panel__head">
        <div>
          <h3>{title}</h3>
          {description && <p>{description}</p>}
        </div>
        {actions && <div className="panel__actions">{actions}</div>}
      </header>
      <div className="panel__body">{children}</div>
    </section>
  )
}

export function TextField({
  label,
  value,
  onChange,
  placeholder,
  hint,
  type = 'text',
  mono,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  hint?: string
  type?: string
  mono?: boolean
}) {
  return (
    <label className="afield">
      <span className="afield__label">{label}</span>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className={mono ? 'is-mono' : undefined}
        spellCheck={false}
        autoComplete="off"
      />
      {hint && <span className="afield__hint">{hint}</span>}
    </label>
  )
}

export function TextAreaField({
  label,
  value,
  onChange,
  placeholder,
  rows = 4,
  hint,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  rows?: number
  hint?: string
}) {
  return (
    <label className="afield">
      <span className="afield__label">{label}</span>
      <textarea
        value={value}
        placeholder={placeholder}
        rows={rows}
        onChange={(event) => onChange(event.target.value)}
      />
      {hint && <span className="afield__hint">{hint}</span>}
    </label>
  )
}

export function NumberField({
  label,
  value,
  onChange,
  step = 0.01,
  min = 0,
  hint,
}: {
  label: string
  value: number
  onChange: (value: number) => void
  step?: number
  min?: number
  hint?: string
}) {
  return (
    <label className="afield">
      <span className="afield__label">{label}</span>
      <input
        type="number"
        value={Number.isFinite(value) ? value : 0}
        step={step}
        min={min}
        onChange={(event) => onChange(Number(event.target.value))}
      />
      {hint && <span className="afield__hint">{hint}</span>}
    </label>
  )
}

export function SelectField({
  label,
  value,
  onChange,
  options,
  hint,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  options: { value: string; label: string }[]
  hint?: string
}) {
  return (
    <label className="afield">
      <span className="afield__label">{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {hint && <span className="afield__hint">{hint}</span>}
    </label>
  )
}

export function Toggle({
  label,
  checked,
  onChange,
  hint,
}: {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
  hint?: string
}) {
  return (
    <label className="toggle">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span className="toggle__track" aria-hidden="true">
        <span />
      </span>
      <span className="toggle__text">
        {label}
        {hint && <small>{hint}</small>}
      </span>
    </label>
  )
}

export function StringList({
  label,
  items,
  onChange,
  placeholder,
  hint,
}: {
  label: string
  items: string[]
  onChange: (items: string[]) => void
  placeholder?: string
  hint?: string
}) {
  return (
    <div className="afield">
      <span className="afield__label">{label}</span>
      <div className="string-list">
        {items.map((item, index) => (
          <div key={index} className="string-list__row">
            <input
              value={item}
              placeholder={placeholder}
              onChange={(event) => onChange(items.map((entry, i) => (i === index ? event.target.value : entry)))}
            />
            <button
              type="button"
              className="icon-btn icon-btn--danger"
              onClick={() => onChange(items.filter((_, i) => i !== index))}
              aria-label={`Remove ${label} item ${index + 1}`}
            >
              <Trash size={15} />
            </button>
          </div>
        ))}
        <button type="button" className="btn btn--sm btn--quiet" onClick={() => onChange([...items, ''])}>
          <Plus size={14} /> Add item
        </button>
      </div>
      {hint && <span className="afield__hint">{hint}</span>}
    </div>
  )
}

export function ImageField({
  label,
  value,
  onChange,
  hint,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  hint?: string
}) {
  const { token, repo, notify } = useAdmin()
  const inputRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)

  async function onFile(file: File | undefined) {
    if (!file) return
    setBusy(true)
    try {
      const result = await uploadImage(token, repo, file, label)
      onChange(result.path)
      notify('Image uploaded and committed to the repo')
    } catch (error) {
      notify(errorMessage(error), 'error')
    } finally {
      setBusy(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  return (
    <div className="afield">
      <span className="afield__label">{label}</span>
      <div className="image-field">
        <div className="image-field__preview">
          {value ? <img src={asset(value)} alt="" /> : <span>No image</span>}
        </div>
        <div className="image-field__side">
          <input
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder="images/hero-pantry.webp"
            className="is-mono"
          />
          <div className="image-field__actions">
            <button
              type="button"
              className="btn btn--sm"
              onClick={() => inputRef.current?.click()}
              disabled={busy}
            >
              <Upload size={14} /> {busy ? 'Uploading…' : 'Upload new'}
            </button>
            {value && (
              <button type="button" className="btn btn--sm btn--quiet" onClick={() => onChange('')}>
                Clear
              </button>
            )}
          </div>
          {hint && <p className="afield__hint">{hint}</p>}
        </div>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        hidden
        onChange={(event) => onFile(event.target.files?.[0])}
      />
    </div>
  )
}
