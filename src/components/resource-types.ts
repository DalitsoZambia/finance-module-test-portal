import type { ReactNode } from 'react'

export type FieldOption = { value: string | number; label: string }

export type FieldDef = {
  name: string
  label: string
  type: 'text' | 'number' | 'textarea' | 'select' | 'tri-bool'
  required?: boolean
  placeholder?: string
  nullable?: boolean
  options?: FieldOption[]
  lookup?: string
  step?: string
  hint?: string
  suggest?: { label: string; load: (values: Record<string, string>) => Promise<unknown> }
}

export function singularize(label: string): string {
  if (/ies$/i.test(label)) return label.replace(/ies$/i, 'y')
  if (/s$/i.test(label)) return label.replace(/s$/i, '')
  return label
}

export function extractSuggestedValue(data: unknown): string {
  if (typeof data === 'string') return data
  if (typeof data === 'number') return String(data)
  if (data && typeof data === 'object') {
    const record = data as Record<string, unknown>
    for (const key of ['code', 'suggestedCode', 'value']) {
      if (typeof record[key] === 'string') return record[key] as string
    }
  }
  return ''
}

export type ResourceColumn<T> = {
  key: string
  label: string
  render?: (row: T) => ReactNode
}

export type ResourceAction<T> = {
  label: string
  variant?: 'default' | 'danger'
  confirm?: string
  run: (row: T) => Promise<unknown>
}

export type LookupLoader = () => Promise<FieldOption[]>

export type ResourceFormSection<T> = {
  fields: FieldDef[]
  submit: (values: Record<string, string>) => Promise<T>
}

export type ResourceEditSection<T> = {
  fields: FieldDef[]
  initialValues: (row: T) => Record<string, string>
  submit: (row: T, values: Record<string, string>) => Promise<T>
}

export type ResourceConfig<T extends { id: number }> = {
  title: string
  description?: string
  columns: ResourceColumn<T>[]
  list: () => Promise<T[]>
  getOne?: (row: T) => Promise<unknown>
  create?: ResourceFormSection<T>
  edit?: ResourceEditSection<T>
  rowActions?: ResourceAction<T>[]
  lookups?: Record<string, LookupLoader>
}

export function coerceFieldValue(field: FieldDef, raw: string): unknown {
  if (field.type === 'number') {
    if (raw === '') return field.nullable ? null : 0
    return Number(raw)
  }
  if (field.type === 'select') {
    if (raw === '') return field.nullable ? null : undefined
    const isNumericOption = field.options?.every((o) => typeof o.value === 'number') ?? true
    return isNumericOption ? Number(raw) : raw
  }
  if (field.type === 'tri-bool') {
    if (raw === '') return null
    return raw === 'true'
  }
  if (field.nullable && raw.trim() === '') return null
  return raw
}

export function buildPayload(fields: FieldDef[], values: Record<string, string>): Record<string, unknown> {
  const payload: Record<string, unknown> = {}
  for (const field of fields) {
    payload[field.name] = coerceFieldValue(field, values[field.name] ?? '')
  }
  return payload
}
