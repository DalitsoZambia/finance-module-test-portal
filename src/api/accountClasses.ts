import { apiRequest } from './client'

export type AccountClass = {
  id: number
  code: string
  normalBalance: number
  statement: number
  isClosedAtYearEnd: boolean
  numberRangeStart: number
  numberRangeEnd: number
  sortOrder: number
}

export async function listAccountClasses(partnerApiKey: string): Promise<AccountClass[]> {
  return apiRequest<AccountClass[]>('/api/account-classes', { partnerApiKey })
}

export async function getAccountClass(id: number, partnerApiKey: string): Promise<AccountClass> {
  return apiRequest<AccountClass>(`/api/account-classes/${id}`, { partnerApiKey })
}
