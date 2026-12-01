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

export async function listAccountClasses(token: string): Promise<AccountClass[]> {
  return apiRequest<AccountClass[]>('/api/account-classes', { token })
}

export async function getAccountClass(id: number, token: string): Promise<AccountClass> {
  return apiRequest<AccountClass>(`/api/account-classes/${id}`, { token })
}
