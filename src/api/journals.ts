import { apiRequest } from './client'

export type Journal = {
  id: number
  companyId: number
  companyName: string | null
  code: string
  name: string
  kind: number
  numberPrefix: string
}

function base(companyId: number) {
  return `/api/companies/${companyId}/journals`
}

export async function listJournals(companyId: number, token: string): Promise<Journal[]> {
  return apiRequest<Journal[]>(base(companyId), { token })
}

export async function getJournal(companyId: number, id: number, token: string): Promise<Journal> {
  return apiRequest<Journal>(`${base(companyId)}/${id}`, { token })
}
