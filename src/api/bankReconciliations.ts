import { apiRequest } from './client'

export type BankReconciliationLine = {
  id: number
  lineNo: number
  statementDate: string
  description: string
  amount: number
  referenceNumber: string | null
  matchedJournalEntryLineId: number | null
  createdJournalEntryId: number | null
  isMatched: boolean
}

export type OutstandingLedgerLine = {
  journalEntryLineId: number
  entryDate: string
  entryNumber: string | null
  description: string | null
  debit: number
  credit: number
}

export type BankReconciliation = {
  id: number
  companyId: number
  accountId: number
  accountCode: string
  accountName: string
  currencyCode: string
  periodStart: string
  periodEnd: string
  openingBalance: number
  statementEndingBalance: number
  reconciledBalance: number
  difference: number
  status: number
  completedAt: string | null
  lines: BankReconciliationLine[]
  outstandingLedgerLines: OutstandingLedgerLine[]
}

export type CreateBankReconciliationLineRequest = {
  statementDate: string
  description: string
  amount: number
  referenceNumber?: string | null
}

export type CreateBankReconciliationRequest = {
  accountId: number
  periodStart: string
  periodEnd: string
  openingBalance: number
  statementEndingBalance: number
  lines: CreateBankReconciliationLineRequest[]
}

export type MatchLineRequest = {
  journalEntryLineId: number
}

export type CreateEntryForLineRequest = {
  offsetAccountId: number
  description: string
}

function base(companyId: number) {
  return `/api/companies/${companyId}/bank-reconciliations`
}

export async function listBankReconciliations(companyId: number, token: string): Promise<BankReconciliation[]> {
  return apiRequest<BankReconciliation[]>(base(companyId), { token })
}

export async function getBankReconciliation(
  companyId: number,
  id: number,
  token: string,
): Promise<BankReconciliation> {
  return apiRequest<BankReconciliation>(`${base(companyId)}/${id}`, { token })
}

export async function createBankReconciliation(
  companyId: number,
  payload: CreateBankReconciliationRequest,
  token: string,
): Promise<BankReconciliation> {
  return apiRequest<BankReconciliation>(base(companyId), { method: 'POST', body: payload, token })
}

export async function matchBankReconciliationLine(
  companyId: number,
  reconciliationId: number,
  lineId: number,
  payload: MatchLineRequest,
  token: string,
): Promise<BankReconciliation> {
  return apiRequest<BankReconciliation>(`${base(companyId)}/${reconciliationId}/lines/${lineId}/match`, {
    method: 'POST',
    body: payload,
    token,
  })
}

export async function unmatchBankReconciliationLine(
  companyId: number,
  reconciliationId: number,
  lineId: number,
  token: string,
): Promise<BankReconciliation> {
  return apiRequest<BankReconciliation>(`${base(companyId)}/${reconciliationId}/lines/${lineId}/unmatch`, {
    method: 'POST',
    token,
  })
}

export async function createEntryForLine(
  companyId: number,
  reconciliationId: number,
  lineId: number,
  payload: CreateEntryForLineRequest,
  token: string,
): Promise<BankReconciliation> {
  return apiRequest<BankReconciliation>(`${base(companyId)}/${reconciliationId}/lines/${lineId}/create-entry`, {
    method: 'POST',
    body: payload,
    token,
  })
}

export async function undoCreatedEntry(
  companyId: number,
  reconciliationId: number,
  lineId: number,
  token: string,
): Promise<BankReconciliation> {
  return apiRequest<BankReconciliation>(`${base(companyId)}/${reconciliationId}/lines/${lineId}/undo-created-entry`, {
    method: 'POST',
    token,
  })
}

export async function completeBankReconciliation(
  companyId: number,
  reconciliationId: number,
  token: string,
): Promise<BankReconciliation> {
  return apiRequest<BankReconciliation>(`${base(companyId)}/${reconciliationId}/complete`, {
    method: 'POST',
    token,
  })
}
