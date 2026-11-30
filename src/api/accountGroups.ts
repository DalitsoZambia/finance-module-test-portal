import { apiRequest } from './client'

export type AccountGroup = {
  id: number
  companyId: number
  companyName: string
  name: string
  code: string | null
  displayOrder: number
  isActive: boolean
  primaryCategoryId: number
  primaryCategoryName: string | null
  parentGroupId: number | null
  numberRangeStart: number
  numberRangeEnd: number
}

export type CreateAccountGroupRequest = {
  primaryCategoryId: number
  parentGroupId?: number | null
  name: string
  code?: string | null
  displayOrder: number
  numberRangeStart: number
  numberRangeEnd: number
}

export type UpdateAccountGroupRequest = {
  name: string
  code?: string | null
  displayOrder: number
  numberRangeStart: number
  numberRangeEnd: number
}

function base(companyId: number) {
  return `/api/companies/${companyId}/account-groups`
}

export async function listAccountGroups(companyId: number, token: string): Promise<AccountGroup[]> {
  return apiRequest<AccountGroup[]>(base(companyId), { token })
}

export async function getAccountGroup(companyId: number, id: number, token: string): Promise<AccountGroup> {
  return apiRequest<AccountGroup>(`${base(companyId)}/${id}`, { token })
}

export async function createAccountGroup(
  companyId: number,
  payload: CreateAccountGroupRequest,
  token: string,
): Promise<AccountGroup> {
  return apiRequest<AccountGroup>(base(companyId), { method: 'POST', body: payload, token })
}

export async function updateAccountGroup(
  companyId: number,
  id: number,
  payload: UpdateAccountGroupRequest,
  token: string,
): Promise<AccountGroup> {
  return apiRequest<AccountGroup>(`${base(companyId)}/${id}`, { method: 'PUT', body: payload, token })
}

export async function activateAccountGroup(companyId: number, id: number, token: string): Promise<void> {
  await apiRequest(`${base(companyId)}/${id}/activate`, { method: 'POST', token })
}

export async function deactivateAccountGroup(companyId: number, id: number, token: string): Promise<void> {
  await apiRequest(`${base(companyId)}/${id}/deactivate`, { method: 'POST', token })
}
