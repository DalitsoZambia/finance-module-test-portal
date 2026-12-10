import { apiRequest } from './client'

export type FiscalPeriod = {
  id: number
  companyId: number
  fiscalYearId: number
  name: string
  startDate: string
  endDate: string
  status: number
}

export type JournalEntryLineTax = {
  id: number
  taxCodeId: number
  taxCodeCode: string
  ratePercent: number
  taxAmount: number | null
  splitLineId: number | null
}

export type JournalEntryLine = {
  id: number
  companyId: number
  companyName: string | null
  journalEntryId: number
  lineNo: number
  accountId: number
  debit: number
  credit: number
  description: string | null
  partyType: number | null
  partyId: number | null
  isSystemGenerated: boolean
  taxes: JournalEntryLineTax[]
}

export type JournalEntry = {
  id: number
  companyId: number
  companyName: string | null
  journalId: number
  journalCode: string | null
  entryNumber: string | null
  entryDate: string
  fiscalPeriodId: number
  fiscalPeriod: FiscalPeriod
  description: string
  reference: string | null
  status: number
  sourceType: number
  sourceId: number | null
  reversalOfEntryId: number | null
  postedAt: string | null
  postedByActorId: number | null
  lines: JournalEntryLine[]
}

export type CreateJournalEntryLineRequest = {
  accountId: number
  debit: number
  credit: number
  description?: string | null
  partyType?: number | null
  partyId?: number | null
  taxCodeIds?: number[]
}

export type CreateJournalEntryRequest = {
  journalId: number
  description: string
  reference?: string | null
  lines: CreateJournalEntryLineRequest[]
}

export type OpeningBalanceLineRequest = {
  accountCode: string
  debit: number
  credit: number
  partyType?: number | null
  partyId?: number | null
}

export type CreateOpeningBalancesRequest = {
  asOf?: string | null
  lines: OpeningBalanceLineRequest[]
}

function base(companyId: number) {
  return `/api/companies/${companyId}/journal-entries`
}

export async function listJournalEntries(companyId: number, token: string): Promise<JournalEntry[]> {
  return apiRequest<JournalEntry[]>(base(companyId), { token })
}

export async function getJournalEntry(companyId: number, id: number, token: string): Promise<JournalEntry> {
  return apiRequest<JournalEntry>(`${base(companyId)}/${id}`, { token })
}

export async function createJournalEntry(
  companyId: number,
  payload: CreateJournalEntryRequest,
  token: string,
): Promise<JournalEntry> {
  return apiRequest<JournalEntry>(base(companyId), { method: 'POST', body: payload, token })
}

export async function createOpeningBalances(
  companyId: number,
  payload: CreateOpeningBalancesRequest,
  token: string,
): Promise<JournalEntry> {
  return apiRequest<JournalEntry>(`${base(companyId)}/opening-balances`, { method: 'POST', body: payload, token })
}

export async function postJournalEntry(companyId: number, id: number, token: string): Promise<JournalEntry> {
  return apiRequest<JournalEntry>(`${base(companyId)}/${id}/post`, { method: 'POST', token })
}

export async function reverseJournalEntry(companyId: number, id: number, token: string): Promise<JournalEntry> {
  return apiRequest<JournalEntry>(`${base(companyId)}/${id}/reverse`, { method: 'POST', token })
}
