import { apiBlobRequest, apiRequest } from './client'

export type QuotationLine = {
  id: number
  lineNo: number
  description: string
  quantity: number
  unitPrice: number
  lineTotal: number
  accountId: number
  accountCode: string
  accountName: string
  taxCodeIds: number[]
}

export type Quotation = {
  id: number
  companyId: number
  customerId: number
  customerCode: string
  customerName: string
  quotationNumber: string
  quotationDate: string
  expiryDate: string
  reference: string | null
  notes: string | null
  status: number
  convertedToInvoiceId: number | null
  subtotal: number
  taxTotal: number
  total: number
  lines: QuotationLine[]
}

export type CreateQuotationLineRequest = {
  description: string
  quantity: number
  unitPrice: number
  accountId: number
  taxCodeIds?: number[]
}

export type CreateQuotationRequest = {
  customerId: number
  quotationDate: string
  expiryDate: string
  reference?: string | null
  notes?: string | null
  lines: CreateQuotationLineRequest[]
}

export type ConvertToInvoiceRequest = {
  invoiceDate: string
  dueDate: string
}

export type Invoice = {
  id: number
  companyId: number
  customerId: number
  customerCode: string
  customerName: string
  invoiceNumber: string
  invoiceDate: string
  dueDate: string
  reference: string | null
  notes: string | null
  status: number
  isDeleted: boolean
  journalEntryId: number | null
  reversalJournalEntryId: number | null
  subtotal: number
  taxTotal: number
  total: number
  lines: QuotationLine[]
}

function base(companyId: number) {
  return `/api/companies/${companyId}/quotations`
}

export async function listQuotations(companyId: number, token: string): Promise<Quotation[]> {
  return apiRequest<Quotation[]>(base(companyId), { token })
}

export async function getQuotation(companyId: number, id: number, token: string): Promise<Quotation> {
  return apiRequest<Quotation>(`${base(companyId)}/${id}`, { token })
}

export async function createQuotation(
  companyId: number,
  payload: CreateQuotationRequest,
  token: string,
): Promise<Quotation> {
  return apiRequest<Quotation>(base(companyId), { method: 'POST', body: payload, token })
}

export async function getQuotationPdf(companyId: number, id: number, token: string): Promise<Blob> {
  return apiBlobRequest(`${base(companyId)}/${id}/pdf`, { token })
}

export async function convertQuotationToInvoice(
  companyId: number,
  id: number,
  payload: ConvertToInvoiceRequest,
  token: string,
): Promise<Invoice> {
  return apiRequest<Invoice>(`${base(companyId)}/${id}/convert-to-invoice`, { method: 'POST', body: payload, token })
}
