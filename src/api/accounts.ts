import { apiRequest } from './client'

export type Account = {
  id: number
  code: string
  name: string
  companyId: number
  companyName: string
  accountGroupId: number
  accountGroupName: string
  accountBehaviorId: number
  accountBehaviorCode: string
  accountBehaviorName: string
  parentAccountId: number | null
  parentAccountName: string | null
  currencyCode: string | null
  allowManualEntries: boolean
  isSystem: boolean
  isActive: boolean
}

export type CreateAccountRequest = {
  code: string
  name: string
  accountGroupId: number
  accountBehaviorId: number
  parentAccountId?: number | null
  isContra?: boolean | null
  currencyCode?: string | null
  allowManualEntries?: boolean | null
}

export type UpdateAccountRequest = {
  name: string
}

function base(companyId: number) {
  return `/api/companies/${companyId}/accounts`
}

export async function listAccounts(companyId: number, token: string): Promise<Account[]> {
  return apiRequest<Account[]>(base(companyId), { token })
}

export async function getAccount(companyId: number, id: number, token: string): Promise<Account> {
  return apiRequest<Account>(`${base(companyId)}/${id}`, { token })
}

export async function createAccount(
  companyId: number,
  payload: CreateAccountRequest,
  token: string,
): Promise<Account> {
  return apiRequest<Account>(base(companyId), { method: 'POST', body: payload, token })
}

export async function updateAccount(
  companyId: number,
  id: number,
  payload: UpdateAccountRequest,
  token: string,
): Promise<Account> {
  return apiRequest<Account>(`${base(companyId)}/${id}`, { method: 'PUT', body: payload, token })
}

export async function activateAccount(companyId: number, id: number, token: string): Promise<void> {
  await apiRequest(`${base(companyId)}/${id}/activate`, { method: 'POST', token })
}

export async function deactivateAccount(companyId: number, id: number, token: string): Promise<void> {
  await apiRequest(`${base(companyId)}/${id}/deactivate`, { method: 'POST', token })
}

export async function suggestAccountCode(
  companyId: number,
  accountClassId: number,
  token: string,
): Promise<unknown> {
  return apiRequest(`${base(companyId)}/suggest-code?accountClassId=${accountClassId}`, { token })
}
