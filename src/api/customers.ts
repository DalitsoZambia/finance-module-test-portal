import { apiRequest } from './client'
import type { Contact, CreateContactRequest, UpdateContactRequest } from './contacts'

export type Customer = Contact

function base(companyId: number) {
  return `/api/companies/${companyId}/customers`
}

export async function listCustomers(companyId: number, token: string): Promise<Customer[]> {
  return apiRequest<Customer[]>(base(companyId), { token })
}

export async function getCustomer(companyId: number, id: number, token: string): Promise<Customer> {
  return apiRequest<Customer>(`${base(companyId)}/${id}`, { token })
}

export async function createCustomer(
  companyId: number,
  payload: CreateContactRequest,
  token: string,
): Promise<Customer> {
  return apiRequest<Customer>(base(companyId), { method: 'POST', body: payload, token })
}

export async function updateCustomer(
  companyId: number,
  id: number,
  payload: UpdateContactRequest,
  token: string,
): Promise<Customer> {
  return apiRequest<Customer>(`${base(companyId)}/${id}`, { method: 'PUT', body: payload, token })
}
