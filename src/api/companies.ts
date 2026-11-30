import { apiRequest } from './client'

const ENDPOINTS = {
  createCompany: '/api/companies',
}

export type Address = {
  line1: string
  line2?: string | null
  city: string
  state?: string | null
  postalCode?: string | null
}

export type TaxCode = {
  code: string
  name: string
  ratePercent: number
}

export type CreateCompanyRequest = {
  email: string
  legalName: string
  displayName: string
  countryCode: string
  baseCurrency: string
  fiscalYearStartMonth: number
  taxId?: string | null
  adminEmail?: string | null
  adminPassword?: string | null
  address: Address
  supportedCurrencies: string[]
  taxCodes: TaxCode[]
}

export type Company = {
  id: number
  legalName: string
  displayName: string
  email: string
  countryCode: string
  baseCurrency: string
  fiscalYearStartMonth: number
  taxId: string | null
  timezone: string
  status: number
  partnerId: number | null
  address: Address
  supportedCurrencies: string[]
  taxCodes: Array<
    TaxCode & {
      id: number
      companyId: number
      companyName: string
      accountId: number
      accountCode: string
      accountName: string
      isActive: boolean
    }
  >
}

export async function createCompany(payload: CreateCompanyRequest): Promise<Company> {
  return apiRequest<Company>(ENDPOINTS.createCompany, {
    method: 'POST',
    body: payload,
  })
}
