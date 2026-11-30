import type { ReactNode } from 'react'
import './detail-view.css'

function formatLabel(key: string): string {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (s) => s.toUpperCase())
    .trim()
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function renderDetailValue(value: unknown): ReactNode {
  if (value === null || value === undefined || value === '') {
    return <span className="detail-empty">—</span>
  }
  if (typeof value === 'boolean') {
    return value ? 'Yes' : 'No'
  }
  if (Array.isArray(value)) {
    if (value.length === 0) return <span className="detail-empty">—</span>
    if (value.every((item) => !isPlainObject(item))) {
      return value.map((item) => String(item)).join(', ')
    }
    return <DetailTable rows={value as Record<string, unknown>[]} />
  }
  if (isPlainObject(value)) {
    return <DetailGroup data={value} />
  }
  return String(value)
}

export function DetailGroup({ data }: { data: Record<string, unknown> }) {
  return (
    <div className="detail-group">
      {Object.entries(data).map(([key, value]) => (
        <div className="detail-field" key={key}>
          <div className="detail-field-label">{formatLabel(key)}</div>
          <div className="detail-field-value">{renderDetailValue(value)}</div>
        </div>
      ))}
    </div>
  )
}

function DetailTable({ rows }: { rows: Record<string, unknown>[] }) {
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
                <td key={col}>{renderDetailValue(row[col])}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
