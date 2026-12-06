import { useEffect, useState, type ReactNode } from 'react'
import { listAccounts, type Account } from '../../../api/accounts'
import { ApiError } from '../../../api/client'
import { formatMoney } from '../../../lib/money'
import {
  getBalanceSheet,
  getBalanceSheetPdf,
  getGeneralLedger,
  getGeneralLedgerPdf,
  getIncomeStatement,
  getIncomeStatementPdf,
  getTrialBalance,
  getTrialBalancePdf,
  type BalanceSheetReport,
  type GeneralLedgerReport,
  type IncomeStatementReport,
  type ReportLine,
  type TrialBalanceReport,
} from '../../../api/reports'
import '../../../components/resource-panel.css'

const REPORT_TABS = ['General Ledger', 'Trial Balance', 'Income Statement', 'Balance Sheet'] as const
type ReportTab = (typeof REPORT_TABS)[number]

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

export function ReportsSection({ companyId, token }: { companyId: number; token: string }) {
  const [tab, setTab] = useState<ReportTab>('General Ledger')
  const [accounts, setAccounts] = useState<Account[]>([])

  useEffect(() => {
    listAccounts(companyId, token).then(setAccounts).catch(() => setAccounts([]))
  }, [companyId, token])

  return (
    <div className="resource-panel">
      <div className="resource-panel-header">
        <div>
          <h2>Reports</h2>
          <p>Query the company's financial reports and download them as PDF.</p>
        </div>
        <div className="resource-panel-toolbar">
          {REPORT_TABS.map((t) => (
            <button
              key={t}
              type="button"
              className={`btn btn-sm${tab === t ? ' btn-primary' : ''}`}
              onClick={() => setTab(t)}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {tab === 'General Ledger' && <GeneralLedgerTab companyId={companyId} token={token} accounts={accounts} />}
      {tab === 'Trial Balance' && <TrialBalanceTab companyId={companyId} token={token} />}
      {tab === 'Income Statement' && <IncomeStatementTab companyId={companyId} token={token} />}
      {tab === 'Balance Sheet' && <BalanceSheetTab companyId={companyId} token={token} />}
    </div>
  )
}

function GeneralLedgerTab({
  companyId,
  token,
  accounts,
}: {
  companyId: number
  token: string
  accounts: Account[]
}) {
  const [accountId, setAccountId] = useState('')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [partyId, setPartyId] = useState('')
  const [report, setReport] = useState<GeneralLedgerReport | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  async function runReport() {
    if (!accountId) return
    setError(null)
    setIsLoading(true)
    try {
      const data = await getGeneralLedger(
        companyId,
        Number(accountId),
        { from: from || undefined, to: to || undefined, partyId: partyId ? Number(partyId) : undefined },
        token,
      )
      setReport(data)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load report.')
    } finally {
      setIsLoading(false)
    }
  }

  async function downloadPdf() {
    if (!accountId) return
    try {
      const blob = await getGeneralLedgerPdf(
        companyId,
        Number(accountId),
        { from: from || undefined, to: to || undefined, partyId: partyId ? Number(partyId) : undefined },
        token,
      )
      downloadBlob(blob, `general-ledger-${accountId}.pdf`)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to download PDF.')
    }
  }

  return (
    <div className="resource-form">
      <div className="resource-form-grid">
        <div className="form-field">
          <label htmlFor="gl-account">Account</label>
          <select id="gl-account" value={accountId} onChange={(e) => setAccountId(e.target.value)}>
            <option value="">— select —</option>
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.code} — {a.name}
              </option>
            ))}
          </select>
        </div>
        <div className="form-field">
          <label htmlFor="gl-from">From (optional)</label>
          <input id="gl-from" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
        </div>
        <div className="form-field">
          <label htmlFor="gl-to">To (optional)</label>
          <input id="gl-to" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
        </div>
        <div className="form-field">
          <label htmlFor="gl-party">Party ID (optional)</label>
          <input id="gl-party" type="number" value={partyId} onChange={(e) => setPartyId(e.target.value)} />
        </div>
      </div>
      <div className="resource-form-actions">
        <button className="btn btn-primary" type="button" disabled={!accountId || isLoading} onClick={runReport}>
          {isLoading ? 'Loading…' : 'Run report'}
        </button>
        <button className="btn" type="button" disabled={!accountId} onClick={downloadPdf}>
          Download PDF
        </button>
      </div>

      {error && <div className="panel-error">{error}</div>}

      {report && (
        <>
          <p>
            <strong>{report.accountCode}</strong> — {report.accountName} ({report.currencyCode})
          </p>
          <p>Opening balance: {formatMoney(report.openingBalance, report.currencyCode)}</p>
          <div className="resource-table-wrap">
            <table className="resource-table">
              <thead>
                <tr>
                  <th>Entry #</th>
                  <th>Date</th>
                  <th>Description</th>
                  <th>Debit</th>
                  <th>Credit</th>
                  <th>Running balance</th>
                </tr>
              </thead>
              <tbody>
                {report.lines.map((line, i) => (
                  <tr key={i}>
                    <td>{line.entryNumber ?? line.journalEntryId}</td>
                    <td>{line.entryDate}</td>
                    <td>{line.description}</td>
                    <td>{formatMoney(line.debit, report.currencyCode)}</td>
                    <td>{formatMoney(line.credit, report.currencyCode)}</td>
                    <td>{formatMoney(line.runningBalance, report.currencyCode)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>Closing balance: {formatMoney(report.closingBalance, report.currencyCode)}</p>
        </>
      )}
    </div>
  )
}

function TrialBalanceTab({ companyId, token }: { companyId: number; token: string }) {
  const [asOf, setAsOf] = useState('')
  const [report, setReport] = useState<TrialBalanceReport | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  async function runReport() {
    setError(null)
    setIsLoading(true)
    try {
      setReport(await getTrialBalance(companyId, { asOf: asOf || undefined }, token))
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load report.')
    } finally {
      setIsLoading(false)
    }
  }

  async function downloadPdf() {
    try {
      const blob = await getTrialBalancePdf(companyId, { asOf: asOf || undefined }, token)
      downloadBlob(blob, 'trial-balance.pdf')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to download PDF.')
    }
  }

  return (
    <div className="resource-form">
      <div className="resource-form-grid">
        <div className="form-field">
          <label htmlFor="tb-asof">As of (optional)</label>
          <input id="tb-asof" type="date" value={asOf} onChange={(e) => setAsOf(e.target.value)} />
        </div>
      </div>
      <div className="resource-form-actions">
        <button className="btn btn-primary" type="button" disabled={isLoading} onClick={runReport}>
          {isLoading ? 'Loading…' : 'Run report'}
        </button>
        <button className="btn" type="button" onClick={downloadPdf}>
          Download PDF
        </button>
      </div>

      {error && <div className="panel-error">{error}</div>}

      {report && (
        <>
          <p>
            As of {report.asOf} ({report.currencyCode}) —{' '}
            <span className={`badge ${report.isBalanced ? 'badge-active' : 'badge-inactive'}`}>
              {report.isBalanced ? 'Balanced' : 'Not balanced'}
            </span>
          </p>
          <div className="resource-table-wrap">
            <table className="resource-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Account</th>
                  <th>Group</th>
                  <th>Debit</th>
                  <th>Credit</th>
                </tr>
              </thead>
              <tbody>
                {report.lines.map((line) => (
                  <tr key={line.accountId}>
                    <td>{line.accountCode}</td>
                    <td>{line.accountName}</td>
                    <td>{line.accountGroupName}</td>
                    <td>{formatMoney(line.debit, report.currencyCode)}</td>
                    <td>{formatMoney(line.credit, report.currencyCode)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            Total debit: {formatMoney(report.totalDebit, report.currencyCode)} · Total credit:{' '}
            {formatMoney(report.totalCredit, report.currencyCode)}
          </p>
        </>
      )}
    </div>
  )
}

function renderGroups(groups: ReportLine[], currencyCode?: string | null): ReactNode {
  return (
    <div className="resource-table-wrap">
      <table className="resource-table">
        <thead>
          <tr>
            <th>Group</th>
            <th>Account</th>
            <th>Amount</th>
          </tr>
        </thead>
        <tbody>
          {groups.map((group) => (
            <>
              {group.accounts.map((acc) => (
                <tr key={acc.accountId}>
                  <td>{group.accountGroupName}</td>
                  <td>
                    {acc.accountCode} — {acc.accountName}
                  </td>
                  <td>{formatMoney(acc.amount, currencyCode)}</td>
                </tr>
              ))}
              <tr key={`${group.accountGroupName}-subtotal`}>
                <td colSpan={2}>
                  <strong>Subtotal</strong>
                </td>
                <td>
                  <strong>{formatMoney(group.subtotal, currencyCode)}</strong>
                </td>
              </tr>
            </>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function IncomeStatementTab({ companyId, token }: { companyId: number; token: string }) {
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [report, setReport] = useState<IncomeStatementReport | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  async function runReport() {
    setError(null)
    setIsLoading(true)
    try {
      setReport(await getIncomeStatement(companyId, { from: from || undefined, to: to || undefined }, token))
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load report.')
    } finally {
      setIsLoading(false)
    }
  }

  async function downloadPdf() {
    try {
      const blob = await getIncomeStatementPdf(companyId, { from: from || undefined, to: to || undefined }, token)
      downloadBlob(blob, 'income-statement.pdf')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to download PDF.')
    }
  }

  return (
    <div className="resource-form">
      <div className="resource-form-grid">
        <div className="form-field">
          <label htmlFor="is-from">From (optional)</label>
          <input id="is-from" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
        </div>
        <div className="form-field">
          <label htmlFor="is-to">To (optional)</label>
          <input id="is-to" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
        </div>
      </div>
      <div className="resource-form-actions">
        <button className="btn btn-primary" type="button" disabled={isLoading} onClick={runReport}>
          {isLoading ? 'Loading…' : 'Run report'}
        </button>
        <button className="btn" type="button" onClick={downloadPdf}>
          Download PDF
        </button>
      </div>

      {error && <div className="panel-error">{error}</div>}

      {report && (
        <>
          <p>
            {report.from} to {report.to} ({report.currencyCode})
          </p>
          <h3>Revenue</h3>
          {renderGroups(report.revenue, report.currencyCode)}
          <p>Total revenue: {formatMoney(report.totalRevenue, report.currencyCode)}</p>
          <h3>Expenses</h3>
          {renderGroups(report.expenses, report.currencyCode)}
          <p>Total expenses: {formatMoney(report.totalExpenses, report.currencyCode)}</p>
          <p>
            <strong>Net income: {formatMoney(report.netIncome, report.currencyCode)}</strong>
          </p>
        </>
      )}
    </div>
  )
}

function BalanceSheetTab({ companyId, token }: { companyId: number; token: string }) {
  const [asOf, setAsOf] = useState('')
  const [report, setReport] = useState<BalanceSheetReport | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  async function runReport() {
    setError(null)
    setIsLoading(true)
    try {
      setReport(await getBalanceSheet(companyId, { asOf: asOf || undefined }, token))
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load report.')
    } finally {
      setIsLoading(false)
    }
  }

  async function downloadPdf() {
    try {
      const blob = await getBalanceSheetPdf(companyId, { asOf: asOf || undefined }, token)
      downloadBlob(blob, 'balance-sheet.pdf')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to download PDF.')
    }
  }

  return (
    <div className="resource-form">
      <div className="resource-form-grid">
        <div className="form-field">
          <label htmlFor="bs-asof">As of (optional)</label>
          <input id="bs-asof" type="date" value={asOf} onChange={(e) => setAsOf(e.target.value)} />
        </div>
      </div>
      <div className="resource-form-actions">
        <button className="btn btn-primary" type="button" disabled={isLoading} onClick={runReport}>
          {isLoading ? 'Loading…' : 'Run report'}
        </button>
        <button className="btn" type="button" onClick={downloadPdf}>
          Download PDF
        </button>
      </div>

      {error && <div className="panel-error">{error}</div>}

      {report && (
        <>
          <p>
            As of {report.asOf} ({report.currencyCode}) —{' '}
            <span className={`badge ${report.isBalanced ? 'badge-active' : 'badge-inactive'}`}>
              {report.isBalanced ? 'Balanced' : 'Not balanced'}
            </span>
          </p>
          <h3>Assets</h3>
          {renderGroups(report.assets, report.currencyCode)}
          <p>Total assets: {formatMoney(report.totalAssets, report.currencyCode)}</p>
          <h3>Liabilities</h3>
          {renderGroups(report.liabilities, report.currencyCode)}
          <p>Total liabilities: {formatMoney(report.totalLiabilities, report.currencyCode)}</p>
          <h3>Equity</h3>
          {renderGroups(report.equity, report.currencyCode)}
          <p>Total equity: {formatMoney(report.totalEquity, report.currencyCode)}</p>
          <p>
            <strong>
              Total liabilities and equity: {formatMoney(report.totalLiabilitiesAndEquity, report.currencyCode)}
            </strong>
          </p>
        </>
      )}
    </div>
  )
}
