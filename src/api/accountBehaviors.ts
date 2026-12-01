import { apiRequest } from './client'

export type AccountBehavior = {
  id: number
  code: string
  name: string
  isContraDefault: boolean
  allowsManualPosting: boolean
  isSingleInstance: boolean
  description: string | null
  allowedClassCodes: string[]
}

export async function listAccountBehaviors(token: string): Promise<AccountBehavior[]> {
  return apiRequest<AccountBehavior[]>('/api/account-behaviors', { token })
}

export async function getAccountBehavior(id: number, token: string): Promise<AccountBehavior> {
  return apiRequest<AccountBehavior>(`/api/account-behaviors/${id}`, { token })
}
