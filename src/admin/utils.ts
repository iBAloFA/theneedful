import { slugify } from '../lib/format'

export function uid(base: string, existing: string[]): string {
  const root = slugify(base) || 'line'
  if (!existing.includes(root)) return root
  let index = 2
  while (existing.includes(`${root}-${index}`)) index += 1
  return `${root}-${index}`
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong. Try again.'
}
