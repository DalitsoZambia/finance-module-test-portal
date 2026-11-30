import { useEffect, useState, type FormEvent } from 'react'
import { ApiError } from '../api/client'
import { extractSuggestedValue, type FieldDef, type FieldOption, type LookupLoader } from './resource-types'

type ResourceFormProps = {
  title: string
  fields: FieldDef[]
  lookups?: Record<string, LookupLoader>
  initialValues?: Record<string, string>
  submitLabel: string
  onSubmit: (values: Record<string, string>) => Promise<void>
  onCancel: () => void
}

export function ResourceForm({
  title,
  fields,
  lookups,
  initialValues,
  submitLabel,
  onSubmit,
  onCancel,
}: ResourceFormProps) {
  const [values, setValues] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {}
    for (const field of fields) {
      initial[field.name] = initialValues?.[field.name] ?? ''
    }
    return initial
  })
  const [lookupOptions, setLookupOptions] = useState<Record<string, FieldOption[]>>({})
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    const lookupNames = Array.from(new Set(fields.map((f) => f.lookup).filter(Boolean))) as string[]
    lookupNames.forEach((name) => {
      const loader = lookups?.[name]
      if (!loader) return
      loader()
        .then((options) => setLookupOptions((prev) => ({ ...prev, [name]: options })))
        .catch(() => setLookupOptions((prev) => ({ ...prev, [name]: [] })))
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function setFieldValue(name: string, value: string) {
    setValues((prev) => ({ ...prev, [name]: value }))
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setIsSubmitting(true)
    try {
      await onSubmit(values)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Request failed. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form className="resource-form" onSubmit={handleSubmit}>
      <h3>{title}</h3>
      {error && <div className="panel-error">{error}</div>}

      <div className="resource-form-grid">
        {fields.map((field) => (
          <div className="form-field" key={field.name}>
            <label htmlFor={`field-${field.name}`}>
              {field.label}
              {!field.required ? ' (optional)' : ''}
            </label>
            {renderField(field, values[field.name] ?? '', setFieldValue, lookupOptions, values)}
            {field.hint && <span className="hint">{field.hint}</span>}
          </div>
        ))}
      </div>

      <div className="resource-form-actions">
        <button className="btn btn-primary" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Saving…' : submitLabel}
        </button>
        <button className="btn" type="button" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </button>
      </div>
    </form>
  )
}

function renderField(
  field: FieldDef,
  value: string,
  setFieldValue: (name: string, value: string) => void,
  lookupOptions: Record<string, FieldOption[]>,
  currentValues: Record<string, string>,
) {
  const id = `field-${field.name}`

  if (field.type === 'textarea') {
    return (
      <textarea
        id={id}
        required={field.required}
        placeholder={field.placeholder}
        value={value}
        onChange={(e) => setFieldValue(field.name, e.target.value)}
        rows={3}
      />
    )
  }

  if (field.type === 'select') {
    const options = field.lookup ? lookupOptions[field.lookup] ?? [] : field.options ?? []
    return (
      <select id={id} required={field.required} value={value} onChange={(e) => setFieldValue(field.name, e.target.value)}>
        <option value="">{field.nullable || !field.required ? '— none —' : '— select —'}</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    )
  }

  if (field.type === 'tri-bool') {
    return (
      <select id={id} value={value} onChange={(e) => setFieldValue(field.name, e.target.value)}>
        <option value="">Default</option>
        <option value="true">Yes</option>
        <option value="false">No</option>
      </select>
    )
  }

  const input = (
    <input
      id={id}
      type={field.type === 'number' ? 'number' : 'text'}
      step={field.step}
      required={field.required}
      placeholder={field.placeholder}
      value={value}
      onChange={(e) => setFieldValue(field.name, e.target.value)}
    />
  )

  if (!field.suggest) return input

  return (
    <div className="field-inline">
      {input}
      <button
        className="btn btn-sm"
        type="button"
        onClick={() => {
          field.suggest!.load(currentValues).then((data) => setFieldValue(field.name, extractSuggestedValue(data)))
        }}
      >
        {field.suggest.label}
      </button>
    </div>
  )
}
