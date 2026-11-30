import { apiBlobRequest, apiRequest } from './client'

export type ReportLine = {
  accountGroupName: string
  accounts: Array<{
    accountId: number
    accountCode: string
    accountName: string
    amount: number
  }>
  subtotal: number
}

export type GeneralLedgerReport = {
  accountId: number
  accountCode: string
  accountName: string
  currencyCode: string
  from: string | null
  to: string | null
  partyId: number | null
  openingBalance: number
  lines: Array<{
    journalEntryId: number
    entryNumber: string | null
    entryDate: string
    description: string | null
    debit: number
    credit: number
    runningBalance: number
  }>
  closingBalance: number
}

export type TrialBalanceReport = {
  asOf: string
  currencyCode: string
  lines: Array<{
    accountId: number
    accountCode: string
    accountName: string
    accountGroupName: string
    debit: number
    credit: number
  }>
  totalDebit: number
  totalCredit: number
  isBalanced: boolean
  otherCurrenciesWithActivity: string[]
}

export type IncomeStatementReport = {
  from: string
  to: string
  currencyCode: string
  revenue: ReportLine[]
  totalRevenue: number
  expenses: ReportLine[]
  totalExpenses: number
  netIncome: number
  otherCurrenciesWithActivity: string[]
}

export type BalanceSheetReport = {
  asOf: string
  currencyCode: string
  assets: ReportLine[]
  totalAssets: number
  liabilities: ReportLine[]
  totalLiabilities: number
  equity: ReportLine[]
  totalEquity: number
  netIncomeForPeriod: number
  totalEquityIncludingCurrentEarnings: number
  totalLiabilitiesAndEquity: number
  isBalanced: boolean
  otherCurrenciesWithActivity: string[]
}

function base(companyId: number) {
  return `/api/companies/${companyId}/reports`
}

function query(params: Record<string, string | number | null | undefined>): string {
  const entries = Object.entries(params).filter(([, v]) => v !== null && v !== undefined && v !== '')
  if (entries.length === 0) return ''
  const search = new URLSearchParams(entries.map(([k, v]) => [k, String(v)]))
  return `?${search.toString()}`
}

export async function getGeneralLedger(
  companyId: number,
  accountId: number,
  params: { from?: string; to?: string; partyId?: number },
  token: string,
): Promise<GeneralLedgerReport> {
  return apiRequest<GeneralLedgerReport>(
    `${base(companyId)}/general-ledger/${accountId}${query(params)}`,
    { token },
  )
}

export async function getGeneralLedgerPdf(
  companyId: number,
  accountId: number,
  params: { from?: string; to?: string; partyId?: number },
  token: string,
): Promise<Blob> {
  return apiBlobRequest(`${base(companyId)}/general-ledger/${accountId}/pdf${query(params)}`, { token })
}

export async function getTrialBalance(
  companyId: number,
  params: { asOf?: string },
  token: string,
): Promise<TrialBalanceReport> {
  return apiRequest<TrialBalanceReport>(`${base(companyId)}/trial-balance${query(params)}`, { token })
}

export async function getTrialBalancePdf(
  companyId: number,
  params: { asOf?: string },
  token: string,
): Promise<Blob> {
  return apiBlobRequest(`${base(companyId)}/trial-balance/pdf${query(params)}`, { token })
}

export async function getIncomeStatement(
  companyId: number,
  params: { from?: string; to?: string },
  token: string,
): Promise<IncomeStatementReport> {
  return apiRequest<IncomeStatementReport>(`${base(companyId)}/income-statement${query(params)}`, { token })
}

export async function getIncomeStatementPdf(
  companyId: number,
  params: { from?: string; to?: string },
  token: string,
): Promise<Blob> {
  return apiBlobRequest(`${base(companyId)}/income-statement/pdf${query(params)}`, { token })
}

export async function getBalanceSheet(
  companyId: number,
  params: { asOf?: string },
  token: string,
): Promise<BalanceSheetReport> {
  return apiRequest<BalanceSheetReport>(`${base(companyId)}/balance-sheet${query(params)}`, { token })
}

export async function getBalanceSheetPdf(
  companyId: number,
  params: { asOf?: string },
  token: string,
): Promise<Blob> {
  return apiBlobRequest(`${base(companyId)}/balance-sheet/pdf${query(params)}`, { token })
}
