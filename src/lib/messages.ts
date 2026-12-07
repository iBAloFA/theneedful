import type { IceProduct, Rental, SiteContent } from './types'

interface Money {
  price: (amount: number) => string
}

export function pantryQuoteMessage(
  content: SiteContent,
  lines: { product: { name: string; unit: string; price: number; weightKg: number }; qty: number }[],
  money: Money,
  subtotal: number,
  weightKg: number,
): string {
  const items = lines.map((line) => `• ${line.qty} × ${line.product.name} (${line.product.unit})`).join('\n')
  return [
    `Hello ${content.brand.name}, I would like a shipping quote for this pantry list:`,
    '',
    items,
    '',
    `Items subtotal: ${money.price(subtotal)}`,
    `Packed weight: approx. ${weightKg.toFixed(1)} kg`,
    'Deliver to: [UK / US / Canada — please confirm]',
    'Name: ',
    'Postcode / ZIP: ',
    'Notes: ',
  ].join('\n')
}

export function iceOrderMessage(
  content: SiteContent,
  lines: { item: IceProduct; qty: number }[],
  money: Money,
  subtotal: number,
): string {
  const items = lines.map((line) => `• ${line.qty} × ${line.item.name} — ${line.item.size}`).join('\n')
  return [
    `Hello ${content.brand.name}, I would like to order ice:`,
    '',
    items,
    '',
    `Order subtotal: ${money.price(subtotal)}`,
    'Delivery zone: ',
    'Address: ',
    'Preferred time: ',
    'Name: ',
  ].join('\n')
}

export function rentalMessage(content: SiteContent, rental: Rental, money: Money): string {
  return [
    `Hello ${content.brand.name}, I would like to rent the ${rental.name}.`,
    '',
    `Output: ${rental.output} · Deposit: ${money.price(rental.deposit)}`,
    'Rental period: ',
    'Site address: ',
    'Name: ',
    'Notes: ',
  ].join('\n')
}
