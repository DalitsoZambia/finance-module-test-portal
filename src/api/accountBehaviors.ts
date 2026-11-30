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

export async function listAccountBehaviors(partnerApiKey: string): Promise<AccountBehavior[]> {
  return apiRequest<AccountBehavior[]>('/api/account-behaviors', { partnerApiKey })
}

export async function getAccountBehavior(id: number, partnerApiKey: string): Promise<AccountBehavior> {
  return apiRequest<AccountBehavior>(`/api/account-behaviors/${id}`, { partnerApiKey })
}
