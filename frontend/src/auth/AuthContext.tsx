import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { AuthUser, Tournament } from '../types'
import { AuthContext, extractUserId } from './auth-context'
import { clearAuth, loadAuth, saveAuth, UNAUTHORIZED_EVENT, type StoredAuth } from './storage'

export function AuthProvider({ children }: { children: ReactNode }): React.JSX.Element {
  const [auth, setAuth] = useState<StoredAuth | null>(loadAuth)

  useEffect(() => {
    function handleUnauth(): void {
      setAuth(null)
      clearAuth()
    }
    window.addEventListener(UNAUTHORIZED_EVENT, handleUnauth)
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, handleUnauth)
  }, [])

  const setSession = useCallback((token: string, user: AuthUser) => {
    const next: StoredAuth = { token, user }
    setAuth(next)
    saveAuth(next)
  }, [])

  const logout = useCallback(() => {
    setAuth(null)
    clearAuth()
  }, [])

  const isOwnerOf = useCallback(
    (tournament: Pick<Tournament, 'ownerId'> | null | undefined): boolean => {
      if (!auth?.user || !tournament) return false
      return extractUserId(tournament.ownerId) === auth.user.id
    },
    [auth]
  )

  const canManage = useCallback(
    (tournament: Pick<Tournament, 'ownerId' | 'coAdminIds'> | null | undefined): boolean => {
      if (!auth?.user || !tournament) return false
      if (extractUserId(tournament.ownerId) === auth.user.id) return true
      return tournament.coAdminIds.some((item) => extractUserId(item) === auth.user.id)
    },
    [auth]
  )

  const value = useMemo(
    () => ({
      user: auth?.user ?? null,
      token: auth?.token ?? null,
      isAuthenticated: auth !== null,
      setSession,
      logout,
      isOwnerOf,
      canManage,
    }),
    [auth, setSession, logout, isOwnerOf, canManage]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
