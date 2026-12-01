import { apiRequest } from './client'

export type Party = {
  id: number
  companyId: number
  companyName: string
  code: string
  name: string
  partyType: number
  isActive: boolean
}

export type CreatePartyRequest = {
  code: string
  name: string
  partyType: number
}

export type UpdatePartyRequest = {
  name: string
  isActive: boolean
}

function base(companyId: number) {
  return `/api/companies/${companyId}/parties`
}

export async function listParties(companyId: number, token: string): Promise<Party[]> {
  return apiRequest<Party[]>(base(companyId), { token })
}

export async function getParty(companyId: number, id: number, token: string): Promise<Party> {
  return apiRequest<Party>(`${base(companyId)}/${id}`, { token })
}

export async function createParty(
  companyId: number,
  payload: CreatePartyRequest,
  token: string,
): Promise<Party> {
  return apiRequest<Party>(base(companyId), { method: 'POST', body: payload, token })
}

export async function updateParty(
  companyId: number,
  id: number,
  payload: UpdatePartyRequest,
  token: string,
): Promise<Party> {
  return apiRequest<Party>(`${base(companyId)}/${id}`, { method: 'PUT', body: payload, token })
}
