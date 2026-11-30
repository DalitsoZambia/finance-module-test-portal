import { apiRequest } from './client'

export type AuditLog = {
  id: number
  timestamp: string
  action: string
  description: string | null
  success: boolean
  statusCode: number
  actorId: string | null
  apiKeyId: number | null
  ipAddress: string | null
  userId: number | null
  companyId: number | null
  partnerId: number | null
}

export async function listAuditLogs(companyId: number, token: string): Promise<AuditLog[]> {
  return apiRequest<AuditLog[]>(`/api/companies/${companyId}/audit-logs`, { token })
}
