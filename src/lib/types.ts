export type CurrencyCode = 'GBP' | 'USD' | 'CAD' | 'NGN'

export interface Product {
  id: string
  name: string
  category: string
  unit: string
  weightKg: number
  price: number
  blurb: string
  description: string
  tags: string[]
  badge?: string
  featured?: boolean
  available: boolean
  image?: string
}

export interface Category {
  id: string
  name: string
  blurb: string
  image: string
}

export interface IceProduct {
  id: string
  name: string
  size: string
  price: number
  blurb: string
  badge?: string
  available: boolean
}

export interface Rental {
  id: string
  name: string
  output: string
  power: string
  storage: string
  daily: number
  weekly: number
  monthly: number
  deposit: number
  includes: string[]
  available: boolean
  image?: string
}

export interface Market {
  code: string
  name: string
  eta: string
  hubs: string
  note: string
}

export interface Step {
  title: string
  body: string
}

export interface Faq {
  q: string
  a: string
}

export interface SiteContent {
  version: number
  brand: {
    name: string
    tagline: string
    legalName: string
    description: string
  }
  announcement: string
  contact: {
    whatsapp: string
    phone: string
    email: string
    address: string
    hours: string
    instagram: string
  }
  currencies: {
    base: CurrencyCode
    // Value of one unit of each currency expressed in base-currency units.
    rates: Record<CurrencyCode, number>
  }
  hero: {
    eyebrow: string
    title: string
    accent: string
    body: string
    image: string
    imageCaption: string
  }
  stats: { value: string; label: string }[]
  features: { title: string; body: string }[]
  categories: Category[]
  products: Product[]
  coldRoom: {
    eyebrow: string
    title: string
    body: string
    image: string
    machineImage: string
    products: IceProduct[]
    zones: { name: string; eta: string; note: string }[]
    notes: string[]
  }
  rentals: Rental[]
  markets: Market[]
  logistics: {
    steps: Step[]
    faqs: Faq[]
    packaging: string[]
    restrictions: string[]
  }
  about: {
    title: string
    body: string
    points: string[]
  }
}
