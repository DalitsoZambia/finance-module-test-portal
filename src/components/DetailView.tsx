import type { ReactNode } from 'react'
import { formatMoney } from '../lib/money'
import './detail-view.css'

const MONEY_KEYS = new Set([
  'debit',
  'credit',
  'amount',
  'openingBalance',
  'closingBalance',
  'runningBalance',
  'totalDebit',
  'totalCredit',
  'totalRevenue',
  'totalExpenses',
  'netIncome',
  'totalAssets',
  'totalLiabilities',
  'totalEquity',
  'netIncomeForPeriod',
  'totalEquityIncludingCurrentEarnings',
  'totalLiabilitiesAndEquity',
  'subtotal',
  'taxAmount',
  'unitPrice',
  'lineTotal',
  'taxTotal',
  'total',
  'statementEndingBalance',
  'reconciledBalance',
  'difference',
])

function formatLabel(key: string): string {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (s) => s.toUpperCase())
    .trim()
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function renderDetailValue(key: string, value: unknown, currencyCode?: string): ReactNode {
  if (value === null || value === undefined || value === '') {
    return <span className="detail-empty">—</span>
  }
  if (typeof value === 'boolean') {
    return value ? 'Yes' : 'No'
  }
  if (MONEY_KEYS.has(key) && typeof value === 'number') {
    return formatMoney(value, currencyCode)
  }
  if (Array.isArray(value)) {
    if (value.length === 0) return <span className="detail-empty">—</span>
    if (value.every((item) => !isPlainObject(item))) {
      return value.map((item) => String(item)).join(', ')
    }
    return <DetailTable rows={value as Record<string, unknown>[]} currencyCode={currencyCode} />
  }
  if (isPlainObject(value)) {
    return <DetailGroup data={value} currencyCode={currencyCode} />
  }
  return String(value)
}

export function DetailGroup({ data, currencyCode }: { data: Record<string, unknown>; currencyCode?: string }) {
  const resolvedCurrency = (data.currencyCode as string | undefined) ?? currencyCode

  return (
    <div className="detail-group">
      {Object.entries(data).map(([key, value]) => (
        <div className="detail-field" key={key}>
          <div className="detail-field-label">{formatLabel(key)}</div>
          <div className="detail-field-value">{renderDetailValue(key, value, resolvedCurrency)}</div>
        </div>
      ))}
    </div>
  )
}

function DetailTable({ rows, currencyCode }: { rows: Record<string, unknown>[]; currencyCode?: string }) {
  const columns = Array.from(new Set(rows.flatMap((row) => Object.keys(row))))
  return (
    <div className="resource-table-wrap">
      <table className="resource-table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col}>{formatLabel(col)}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={index}>
              {columns.map((col) => (
                <td key={col}>
                  {renderDetailValue(col, row[col], (row.currencyCode as string | undefined) ?? currencyCode)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
