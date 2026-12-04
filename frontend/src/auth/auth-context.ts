import { createContext } from 'react'
import type { AuthUser, Tournament, UserSummary } from '../types'

export interface AuthContextValue {
  user: AuthUser | null
  token: string | null
  isAuthenticated: boolean
  setSession: (token: string, user: AuthUser) => void
  logout: () => void
  isOwnerOf: (tournament: Pick<Tournament, 'ownerId'> | null | undefined) => boolean
  canManage: (tournament: Pick<Tournament, 'ownerId' | 'coAdminIds'> | null | undefined) => boolean
}

export function extractUserId(ref: string | UserSummary): string {
  return typeof ref === 'string' ? ref : ref.id
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined)
