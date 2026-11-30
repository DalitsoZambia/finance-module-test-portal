import { apiRequest } from './client'
import type { AccountClass } from './accountClasses'

export type PrimaryCategory = {
  id: number
  companyId: number
  companyName: string | null
  accountClassId: number
  accountClass: AccountClass
  name: string
  displayOrder: number
  isActive: boolean
  numberRangeStart: number
  numberRangeEnd: number
}

function base(companyId: number) {
  return `/api/companies/${companyId}/primary-categories`
}

export async function listPrimaryCategories(companyId: number, token: string): Promise<PrimaryCategory[]> {
  return apiRequest<PrimaryCategory[]>(base(companyId), { token })
}

export async function getPrimaryCategory(
  companyId: number,
  id: number,
  token: string,
): Promise<PrimaryCategory> {
  return apiRequest<PrimaryCategory>(`${base(companyId)}/${id}`, { token })
}

export async function activatePrimaryCategory(companyId: number, id: number, token: string): Promise<void> {
  await apiRequest(`${base(companyId)}/${id}/activate`, { method: 'POST', token })
}

export async function deactivatePrimaryCategory(companyId: number, id: number, token: string): Promise<void> {
  await apiRequest(`${base(companyId)}/${id}/deactivate`, { method: 'POST', token })
}
