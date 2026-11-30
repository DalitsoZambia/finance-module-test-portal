import { createContext } from 'react'
import type { AuthResponse } from '../api/auth'

export type StoredAuth = AuthResponse

export type AuthContextValue = {
  token: string | null
  email: string | null
  userId: number | null
  companyId: number | null
  isAuthenticated: boolean
  setAuth: (auth: StoredAuth) => void
  clearAuth: () => void
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined)
