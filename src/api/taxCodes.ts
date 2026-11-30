import { apiRequest } from './client'

export type TaxCode = {
  id: number
  companyId: number
  companyName: string
  code: string
  name: string
  ratePercent: number
  accountId: number
  accountCode: string
  accountName: string
  isActive: boolean
}

export type CreateTaxCodeRequest = {
  code: string
  name: string
  ratePercent: number
  accountId: number
}

export type UpdateTaxCodeRequest = {
  name: string
  ratePercent: number
  isActive: boolean
}

function base(companyId: number) {
  return `/api/companies/${companyId}/tax-codes`
}

export async function listTaxCodes(companyId: number, token: string): Promise<TaxCode[]> {
  return apiRequest<TaxCode[]>(base(companyId), { token })
}

export async function getTaxCode(companyId: number, id: number, token: string): Promise<TaxCode> {
  return apiRequest<TaxCode>(`${base(companyId)}/${id}`, { token })
}

export async function createTaxCode(
  companyId: number,
  payload: CreateTaxCodeRequest,
  token: string,
): Promise<TaxCode> {
  return apiRequest<TaxCode>(base(companyId), { method: 'POST', body: payload, token })
}

export async function updateTaxCode(
  companyId: number,
  id: number,
  payload: UpdateTaxCodeRequest,
  token: string,
): Promise<TaxCode> {
  return apiRequest<TaxCode>(`${base(companyId)}/${id}`, { method: 'PUT', body: payload, token })
}
