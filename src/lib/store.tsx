import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import seed from '../data/defaultContent.json'
import type { CurrencyCode, Product, SiteContent } from './types'
import { formatMoney } from './format'

const CURRENCY_KEY = 'tn.currency'
const CART_KEY = 'tn.cart'

export interface CartLine {
  id: string
  qty: number
}

interface Toast {
  id: number
  text: string
}

interface SiteContextValue {
  content: SiteContent
  source: 'seed' | 'live'
  currency: CurrencyCode
  setCurrency: (code: CurrencyCode) => void
  price: (amount: number) => string
  convert: (amount: number) => number
  cart: CartLine[]
  cartCount: number
  cartWeight: number
  cartSubtotal: number
  cartDetailed: { product: Product; qty: number }[]
  addToCart: (id: string, qty?: number) => void
  setQty: (id: string, qty: number) => void
  removeFromCart: (id: string) => void
  clearCart: () => void
  cartOpen: boolean
  openCart: () => void
  closeCart: () => void
  toast: Toast | null
  notify: (text: string) => void
}

const SiteContext = createContext<SiteContextValue | null>(null)

function readStoredCart(): CartLine[] {
  try {
    const raw = localStorage.getItem(CART_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as CartLine[]
    if (!Array.isArray(parsed)) return []
    return parsed.filter((line) => typeof line.id === 'string' && Number.isFinite(line.qty) && line.qty > 0)
  } catch {
    return []
  }
}

export function SiteProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<SiteContent>(seed as SiteContent)
  const [source, setSource] = useState<'seed' | 'live'>('seed')
  const [currency, setCurrencyState] = useState<CurrencyCode>(() => {
    const stored = localStorage.getItem(CURRENCY_KEY)
    return stored === 'USD' || stored === 'CAD' || stored === 'NGN' || stored === 'GBP' ? stored : 'NGN'
  })
  const [cart, setCart] = useState<CartLine[]>(readStoredCart)
  const [cartOpen, setCartOpen] = useState(false)
  const [toast, setToast] = useState<Toast | null>(null)
  const toastTimer = useRef<number | null>(null)

  useEffect(() => {
    let cancelled = false
    const url = `${import.meta.env.BASE_URL}data/content.json?v=${Date.now()}`
    fetch(url, { cache: 'no-store' })
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
      .then((data: SiteContent) => {
        if (cancelled || !data || !Array.isArray(data.products)) return
        // Pre-Naira content stored GBP amounts; converting it with Naira rates would show ₦0.
        if (data.currencies?.base !== 'NGN') return
        setContent(data)
        setSource('live')
      })
      .catch(() => {
        // The bundled seed content keeps the site usable until the first publish.
      })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    localStorage.setItem(CURRENCY_KEY, currency)
  }, [currency])

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart))
  }, [cart])

  const notify = useCallback((text: string) => {
    if (toastTimer.current) window.clearTimeout(toastTimer.current)
    setToast({ id: Date.now(), text })
    toastTimer.current = window.setTimeout(() => setToast(null), 2600)
  }, [])

  const cartDetailed = useMemo(
    () =>
      cart.flatMap((line) => {
        const product = content.products.find((item) => item.id === line.id)
        return product ? [{ product, qty: line.qty }] : []
      }),
    [cart, content.products],
  )

  const cartCount = useMemo(() => cartDetailed.reduce((total, line) => total + line.qty, 0), [cartDetailed])
  const cartWeight = useMemo(
    () => cartDetailed.reduce((total, line) => total + line.product.weightKg * line.qty, 0),
    [cartDetailed],
  )
  const cartSubtotal = useMemo(
    () => cartDetailed.reduce((total, line) => total + line.product.price * line.qty, 0),
    [cartDetailed],
  )

  const rawRate = content.currencies.rates[currency] ?? seed.currencies.rates[currency] ?? 1
  const rate = rawRate > 0 ? rawRate : 1
  const convert = useCallback((amount: number) => Math.round((amount / rate) * 100) / 100, [rate])
  const price = useCallback((amount: number) => formatMoney(convert(amount), currency), [convert, currency])

  const addToCart = useCallback(
    (id: string, qty = 1) => {
      setCart((current) => {
        const existing = current.find((line) => line.id === id)
        if (existing) {
          return current.map((line) =>
            line.id === id ? { ...line, qty: Math.min(99, line.qty + qty) } : line,
          )
        }
        return [...current, { id, qty: Math.min(99, qty) }]
      })
      const product = content.products.find((item) => item.id === id)
      notify(product ? `${product.name} added to your list` : 'Added to your list')
    },
    [content.products, notify],
  )

  const setQty = useCallback((id: string, qty: number) => {
    setCart((current) =>
      qty <= 0
        ? current.filter((line) => line.id !== id)
        : current.map((line) => (line.id === id ? { ...line, qty: Math.min(99, qty) } : line)),
    )
  }, [])

  const removeFromCart = useCallback((id: string) => {
    setCart((current) => current.filter((line) => line.id !== id))
  }, [])

  const clearCart = useCallback(() => setCart([]), [])

  const setCurrency = useCallback((code: CurrencyCode) => setCurrencyState(code), [])
  const openCart = useCallback(() => setCartOpen(true), [])
  const closeCart = useCallback(() => setCartOpen(false), [])

  const value: SiteContextValue = {
    content,
    source,
    currency,
    setCurrency,
    price,
    convert,
    cart,
    cartCount,
    cartWeight,
    cartSubtotal,
    cartDetailed,
    addToCart,
    setQty,
    removeFromCart,
    clearCart,
    cartOpen,
    openCart,
    closeCart,
    toast,
    notify,
  }

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>
}

export function useSite(): SiteContextValue {
  const context = useContext(SiteContext)
  if (!context) throw new Error('useSite must be used inside SiteProvider')
  return context
}
