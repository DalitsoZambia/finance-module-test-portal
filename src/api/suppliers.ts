import { apiRequest } from './client'
import type { Contact, CreateContactRequest, UpdateContactRequest } from './contacts'

export type Supplier = Contact

function base(companyId: number) {
  return `/api/companies/${companyId}/suppliers`
}

export async function listSuppliers(companyId: number, token: string): Promise<Supplier[]> {
  return apiRequest<Supplier[]>(base(companyId), { token })
}

export async function getSupplier(companyId: number, id: number, token: string): Promise<Supplier> {
  return apiRequest<Supplier>(`${base(companyId)}/${id}`, { token })
}

export async function createSupplier(
  companyId: number,
  payload: CreateContactRequest,
  token: string,
): Promise<Supplier> {
  return apiRequest<Supplier>(base(companyId), { method: 'POST', body: payload, token })
}

export async function updateSupplier(
  companyId: number,
  id: number,
  payload: UpdateContactRequest,
  token: string,
): Promise<Supplier> {
  return apiRequest<Supplier>(`${base(companyId)}/${id}`, { method: 'PUT', body: payload, token })
}
