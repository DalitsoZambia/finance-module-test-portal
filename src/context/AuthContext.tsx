import { useMemo, useState, type ReactNode } from 'react'
import { decodeJwtPayload } from '../lib/jwt'
import { AuthContext, type AuthContextValue, type StoredAuth } from './auth-context'

const STORAGE_KEY = 'finance-system.company-auth'

function loadStoredAuth(): StoredAuth | null {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as StoredAuth
  } catch {
    return null
  }
}

function companyIdFromToken(token: string | null): number | null {
  if (!token) return null
  const payload = decodeJwtPayload(token)
  const companyId = payload?.companyId
  if (typeof companyId === 'string' || typeof companyId === 'number') {
    const parsed = Number(companyId)
    return Number.isFinite(parsed) ? parsed : null
  }
  return null
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [auth, setAuthState] = useState<StoredAuth | null>(() => loadStoredAuth())

  const value = useMemo<AuthContextValue>(
    () => ({
      token: auth?.token ?? null,
      email: auth?.email ?? null,
      userId: auth?.userId ?? null,
      companyId: companyIdFromToken(auth?.token ?? null),
      isAuthenticated: Boolean(auth?.token),
      setAuth: (next) => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
        setAuthState(next)
      },
      clearAuth: () => {
        localStorage.removeItem(STORAGE_KEY)
        setAuthState(null)
      },
    }),
    [auth],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
