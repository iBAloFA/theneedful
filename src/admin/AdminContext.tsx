import { createContext, useContext } from 'react'
import type { RepoConfig } from '../lib/github'
import type { SiteContent } from '../lib/types'

export type AdminTab = 'overview' | 'site' | 'pantry' | 'cold' | 'rentals' | 'logistics' | 'advanced'

export interface AdminContextValue {
  draft: SiteContent
  setDraft: (updater: (draft: SiteContent) => SiteContent) => void
  patch: (partial: Partial<SiteContent>) => void
  token: string
  repo: RepoConfig
  notify: (text: string, tone?: 'ok' | 'error') => void
  goTab: (tab: AdminTab) => void
}

export const AdminCtx = createContext<AdminContextValue | null>(null)

export function useAdmin(): AdminContextValue {
  const value = useContext(AdminCtx)
  if (!value) throw new Error('useAdmin must be used inside the admin shell')
  return value
}
