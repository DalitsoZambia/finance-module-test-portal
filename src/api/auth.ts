import { apiRequest } from './client'

const ENDPOINTS = {
  companyLogin: '/api/auth/login/company',
}

export type CompanyLoginRequest = {
  email: string
  password: string
}

export type AuthResponse = {
  token: string
  expiresAt: string
  userId: number
  email: string
}

export async function companyLogin(payload: CompanyLoginRequest): Promise<AuthResponse> {
  return apiRequest<AuthResponse>(ENDPOINTS.companyLogin, {
    method: 'POST',
    body: payload,
  })
}
