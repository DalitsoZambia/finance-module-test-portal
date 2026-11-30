import { apiRequest } from './client'

export type AccountType = {
  id: number
  name: string
  description: string | null
  isActive: boolean
  companyId: number
  companyName: string | null
}

export type CreateAccountTypeRequest = {
  accountBehaviorId: number
  name: string
  description?: string | null
}

export type UpdateAccountTypeRequest = {
  name: string
  description?: string | null
}

function base(companyId: number) {
  return `/api/companies/${companyId}/account-types`
}

export async function listAccountTypes(companyId: number, token: string): Promise<AccountType[]> {
  return apiRequest<AccountType[]>(base(companyId), { token })
}

export async function getAccountType(companyId: number, id: number, token: string): Promise<AccountType> {
  return apiRequest<AccountType>(`${base(companyId)}/${id}`, { token })
}

export async function createAccountType(
  companyId: number,
  payload: CreateAccountTypeRequest,
  token: string,
): Promise<AccountType> {
  return apiRequest<AccountType>(base(companyId), { method: 'POST', body: payload, token })
}

export async function updateAccountType(
  companyId: number,
  id: number,
  payload: UpdateAccountTypeRequest,
  token: string,
): Promise<AccountType> {
  return apiRequest<AccountType>(`${base(companyId)}/${id}`, { method: 'PUT', body: payload, token })
}

export async function activateAccountType(companyId: number, id: number, token: string): Promise<void> {
  await apiRequest(`${base(companyId)}/${id}/activate`, { method: 'POST', token })
}

export async function deactivateAccountType(companyId: number, id: number, token: string): Promise<void> {
  await apiRequest(`${base(companyId)}/${id}/deactivate`, { method: 'POST', token })
}
