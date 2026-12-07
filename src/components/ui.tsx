import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { ChevronDown, Minus, Plus, X } from './Icons'

export function PageHero({
  eyebrow,
  title,
  accent,
  body,
  meta,
}: {
  eyebrow: string
  title: string
  accent?: string
  body?: string
  meta?: ReactNode
}) {
  return (
    <section className="page-hero">
      <div className="container page-hero__inner">
        <p className="eyebrow">
          <span className="eyebrow__dot" aria-hidden="true" />
          {eyebrow}
        </p>
        <h1 className="page-hero__title">
          {title} {accent && <em>{accent}</em>}
        </h1>
        {body && <p className="page-hero__body">{body}</p>}
        {meta && <div className="page-hero__meta">{meta}</div>}
      </div>
    </section>
  )
}

export function Reveal({
  children,
  delay = 0,
  className = '',
}: {
  children: ReactNode
  delay?: number
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const node = ref.current
    if (!node) return
    if (!('IntersectionObserver' in window)) {
      setShown(true)
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShown(true)
          observer.disconnect()
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      className={`reveal ${shown ? 'is-in' : ''} ${className}`.trim()}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  )
}

export function SectionHead({
  eyebrow,
  title,
  accent,
  body,
  align = 'left',
  action,
}: {
  eyebrow: string
  title: string
  accent?: string
  body?: string
  align?: 'left' | 'center'
  action?: ReactNode
}) {
  return (
    <div className={`section-head section-head--${align}`}>
      <div>
        <p className="eyebrow">
          <span className="eyebrow__dot" aria-hidden="true" />
          {eyebrow}
        </p>
        <h2 className="section-head__title">
          {title} {accent && <em>{accent}</em>}
        </h2>
        {body && <p className="section-head__body">{body}</p>}
      </div>
      {action && <div className="section-head__action">{action}</div>}
    </div>
  )
}

export function Accordion({ items }: { items: { q: string; a: string }[] }) {
  return (
    <div className="accordion">
      {items.map((item) => (
        <details key={item.q} className="accordion__item">
          <summary>
            <span>{item.q}</span>
            <ChevronDown size={18} className="accordion__chev" />
          </summary>
          <p>{item.a}</p>
        </details>
      ))}
    </div>
  )
}

export function Modal({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="modal" role="presentation" onClick={onClose}>
      <div
        className="modal__panel"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(event) => event.stopPropagation()}
      >
        <header className="modal__head">
          <h3>{title}</h3>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </header>
        <div className="modal__body">{children}</div>
      </div>
    </div>
  )
}

export function Stepper({
  value,
  onChange,
  min = 0,
  max = 99,
  label,
}: {
  value: number
  onChange: (next: number) => void
  min?: number
  max?: number
  label: string
}) {
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button type="button" onClick={() => onChange(Math.max(min, value - 1))} aria-label={`Decrease ${label}`}>
        <Minus size={15} />
      </button>
      <span aria-live="polite">{value}</span>
      <button type="button" onClick={() => onChange(Math.min(max, value + 1))} aria-label={`Increase ${label}`}>
        <Plus size={15} />
      </button>
    </div>
  )
}
