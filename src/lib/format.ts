import type { CurrencyCode } from './types'

export const CURRENCY_META: Record<CurrencyCode, { label: string; locale: string; decimals: number }> = {
  GBP: { label: 'GBP £', locale: 'en-GB', decimals: 2 },
  USD: { label: 'USD $', locale: 'en-US', decimals: 2 },
  CAD: { label: 'CAD C$', locale: 'en-CA', decimals: 2 },
  NGN: { label: 'NGN ₦', locale: 'en-NG', decimals: 0 },
}

export function formatMoney(value: number, code: CurrencyCode): string {
  const { locale, decimals } = CURRENCY_META[code]
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: code,
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value)
}

export function asset(path: string): string {
  if (!path) return ''
  if (/^(https?:|data:|blob:|\/)/.test(path)) return path
  return `${import.meta.env.BASE_URL}${path.replace(/^\.?\//, '')}`
}

export function waHref(number: string, text: string): string {
  const digits = (number || '').replace(/\D/g, '')
  const query = `?text=${encodeURIComponent(text)}`
  return digits ? `https://wa.me/${digits}${query}` : `https://wa.me/${query}`
}

export function mailtoHref(email: string, subject: string, body: string): string {
  const query = `subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  return `mailto:${email || ''}?${query}`
}

export function telHref(phone: string): string {
  return `tel:${(phone || '').replace(/[^\d+]/g, '')}`
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

export function formatWeight(kg: number): string {
  if (kg < 1) return `${Math.round(kg * 1000)} g`
  return `${Number(kg.toFixed(1))} kg`
}
