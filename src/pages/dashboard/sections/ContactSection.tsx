import { useEffect, useState, type FormEvent } from 'react'
import type { Contact, CreateContactRequest, UpdateContactRequest } from '../../../api/contacts'
import { ApiError } from '../../../api/client'
import { ActiveBadge } from '../../../components/Badge'
import { ActionsMenu } from '../../../components/ActionsMenu'
import { DetailGroup } from '../../../components/DetailView'
import { Drawer } from '../../../components/Drawer'
import { singularize } from '../../../components/resource-types'
import '../../../components/resource-panel.css'

type ContactForm = {
  code: string
  name: string
  isActive: string
  email: string
  contactNumber: string
  addressLine1: string
  addressLine2: string
  city: string
  state: string
  postalCode: string
  bankName: string
  branchName: string
  sortCode: string
  accountNumber: string
  currency: string
  taxId: string
  notes: string
}

function emptyForm(): ContactForm {
  return {
    code: '',
    name: '',
    isActive: 'true',
    email: '',
    contactNumber: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    postalCode: '',
    bankName: '',
    branchName: '',
    sortCode: '',
    accountNumber: '',
    currency: '',
    taxId: '',
    notes: '',
  }
}

function formFromContact(contact: Contact): ContactForm {
  return {
    code: contact.code,
    name: contact.name,
    isActive: String(contact.isActive),
    email: contact.email ?? '',
    contactNumber: contact.contactNumber ?? '',
    addressLine1: contact.address.line1,
    addressLine2: contact.address.line2 ?? '',
    city: contact.address.city,
    state: contact.address.state ?? '',
    postalCode: contact.address.postalCode ?? '',
    bankName: contact.bankDetails?.bankName ?? '',
    branchName: contact.bankDetails?.branchName ?? '',
    sortCode: contact.bankDetails?.sortCode ?? '',
    accountNumber: contact.bankDetails?.accountNumber ?? '',
    currency: contact.bankDetails?.currency ?? '',
    taxId: contact.taxId ?? '',
    notes: contact.notes ?? '',
  }
}

function toCreatePayload(form: ContactForm): CreateContactRequest {
  const hasBankDetails = [form.bankName, form.branchName, form.sortCode, form.accountNumber, form.currency].some(
    (v) => v.trim() !== '',
  )

  return {
    code: form.code,
    name: form.name,
    email: form.email.trim() || null,
    contactNumber: form.contactNumber.trim() || null,
    address: {
      line1: form.addressLine1,
      line2: form.addressLine2.trim() || null,
      city: form.city,
      state: form.state.trim() || null,
      postalCode: form.postalCode.trim() || null,
    },
    bankDetails: hasBankDetails
      ? {
          bankName: form.bankName.trim() || null,
          branchName: form.branchName.trim() || null,
          sortCode: form.sortCode.trim() || null,
          accountNumber: form.accountNumber.trim() || null,
          currency: form.currency.trim() || null,
        }
      : null,
    taxId: form.taxId.trim() || null,
    notes: form.notes.trim() || null,
  }
}

function toUpdatePayload(form: ContactForm): UpdateContactRequest {
  return {
    ...toCreatePayload(form),
    isActive: form.isActive === 'true',
  }
}

type ContactSectionProps = {
  title: string
  description: string
  companyId: number
  token: string
  list: (companyId: number, token: string) => Promise<Contact[]>
  get: (companyId: number, id: number, token: string) => Promise<Contact>
  create: (companyId: number, payload: CreateContactRequest, token: string) => Promise<Contact>
  update: (companyId: number, id: number, payload: UpdateContactRequest, token: string) => Promise<Contact>
}

export function ContactSection({ title, description, companyId, token, list, get, create, update }: ContactSectionProps) {
  const [rows, setRows] = useState<Contact[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [listError, setListError] = useState<string | null>(null)

  const [mode, setMode] = useState<'none' | 'create' | 'edit'>('none')
  const [editingRow, setEditingRow] = useState<Contact | null>(null)
  const [form, setForm] = useState<ContactForm>(emptyForm())
  const [formError, setFormError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [viewedContact, setViewedContact] = useState<unknown>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [busyRowId, setBusyRowId] = useState<number | null>(null)

  function refresh() {
    setIsLoading(true)
    list(companyId, token)
      .then((data) => {
        setRows(data)
        setIsLoading(false)
      })
      .catch((err) => {
        setListError(err instanceof ApiError ? err.message : `Failed to load ${title.toLowerCase()}.`)
        setIsLoading(false)
      })
  }

  useEffect(() => {
    list(companyId, token)
      .then((data) => {
        setRows(data)
        setIsLoading(false)
      })
      .catch((err) => {
        setListError(err instanceof ApiError ? err.message : `Failed to load ${title.toLowerCase()}.`)
        setIsLoading(false)
      })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function setField(patch: Partial<ContactForm>) {
    setForm((prev) => ({ ...prev, ...patch }))
  }

  function openCreate() {
    setForm(emptyForm())
    setFormError(null)
    setMode('create')
  }

  function openEdit(row: Contact) {
    setEditingRow(row)
    setForm(formFromContact(row))
    setFormError(null)
    setMode('edit')
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setFormError(null)
    setIsSubmitting(true)
    try {
      if (mode === 'edit' && editingRow) {
        await update(companyId, editingRow.id, toUpdatePayload(form), token)
      } else {
        await create(companyId, toCreatePayload(form), token)
      }
      setMode('none')
      setEditingRow(null)
      refresh()
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Request failed. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleView(row: Contact) {
    setActionError(null)
    setBusyRowId(row.id)
    try {
      const data = await get(companyId, row.id, token)
      setViewedContact(data)
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Failed to load details.')
    } finally {
      setBusyRowId(null)
    }
  }

  return (
    <div className="resource-panel">
      <div className="resource-panel-header">
        <div>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
        <div className="resource-panel-toolbar">
          <button className="btn" type="button" onClick={refresh}>
            Refresh
          </button>
          <button className="btn btn-primary" type="button" onClick={() => (mode === 'create' ? setMode('none') : openCreate())}>
            {mode === 'create' ? 'Close' : `New ${singularize(title)}`}
          </button>
        </div>
      </div>

      {actionError && <div className="panel-error">{actionError}</div>}

      {(mode === 'create' || mode === 'edit') && (
        <form className="resource-form" onSubmit={handleSubmit}>
          <h3>{mode === 'edit' ? `Edit ${singularize(title)} #${editingRow?.id}` : `New ${singularize(title)}`}</h3>
          {formError && <div className="panel-error">{formError}</div>}

          <div className="resource-form-grid">
            <div className="form-field">
              <label htmlFor="contact-code">Code</label>
              <input
                id="contact-code"
                required
                disabled={mode === 'edit'}
                value={form.code}
                onChange={(e) => setField({ code: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label htmlFor="contact-name">Name</label>
              <input id="contact-name" required value={form.name} onChange={(e) => setField({ name: e.target.value })} />
            </div>
            {mode === 'edit' && (
              <div className="form-field">
                <label htmlFor="contact-is-active">Active</label>
                <select id="contact-is-active" value={form.isActive} onChange={(e) => setField({ isActive: e.target.value })}>
                  <option value="true">Yes</option>
                  <option value="false">No</option>
                </select>
              </div>
            )}
            <div className="form-field">
              <label htmlFor="contact-email">Email (optional)</label>
              <input
                id="contact-email"
                type="email"
                value={form.email}
                onChange={(e) => setField({ email: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label htmlFor="contact-contact-number">Contact number (optional)</label>
              <input
                id="contact-contact-number"
                value={form.contactNumber}
                onChange={(e) => setField({ contactNumber: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label htmlFor="contact-tax-id">Tax ID (optional)</label>
              <input id="contact-tax-id" value={form.taxId} onChange={(e) => setField({ taxId: e.target.value })} />
            </div>
          </div>

          <div className="form-section">
            <p className="form-section-title">Address</p>
            <div className="form-field">
              <label htmlFor="contact-address-line1">Address line 1</label>
              <input
                id="contact-address-line1"
                required
                value={form.addressLine1}
                onChange={(e) => setField({ addressLine1: e.target.value })}
              />
            </div>
            <div className="form-field">
              <label htmlFor="contact-address-line2">Address line 2 (optional)</label>
              <input
                id="contact-address-line2"
                value={form.addressLine2}
                onChange={(e) => setField({ addressLine2: e.target.value })}
              />
            </div>
            <div className="form-row-3">
              <div className="form-field">
                <label htmlFor="contact-city">City</label>
                <input id="contact-city" required value={form.city} onChange={(e) => setField({ city: e.target.value })} />
              </div>
              <div className="form-field">
                <label htmlFor="contact-state">State (optional)</label>
                <input id="contact-state" value={form.state} onChange={(e) => setField({ state: e.target.value })} />
              </div>
              <div className="form-field">
                <label htmlFor="contact-postal-code">Postal code (optional)</label>
                <input
                  id="contact-postal-code"
                  value={form.postalCode}
                  onChange={(e) => setField({ postalCode: e.target.value })}
                />
              </div>
            </div>
          </div>

          <details className="form-section">
            <summary>
              <p className="form-section-title">Banking details (optional)</p>
            </summary>
            <div className="resource-form-grid">
              <div className="form-field">
                <label htmlFor="contact-bank-name">Bank name</label>
                <input id="contact-bank-name" value={form.bankName} onChange={(e) => setField({ bankName: e.target.value })} />
              </div>
              <div className="form-field">
                <label htmlFor="contact-branch-name">Branch name</label>
                <input
                  id="contact-branch-name"
                  value={form.branchName}
                  onChange={(e) => setField({ branchName: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor="contact-sort-code">Sort code</label>
                <input id="contact-sort-code" value={form.sortCode} onChange={(e) => setField({ sortCode: e.target.value })} />
              </div>
              <div className="form-field">
                <label htmlFor="contact-account-number">Account number</label>
                <input
                  id="contact-account-number"
                  value={form.accountNumber}
                  onChange={(e) => setField({ accountNumber: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor="contact-bank-currency">Currency</label>
                <input
                  id="contact-bank-currency"
                  placeholder="ZMW"
                  value={form.currency}
                  onChange={(e) => setField({ currency: e.target.value })}
                />
              </div>
            </div>
          </details>

          <div className="form-field">
            <label htmlFor="contact-notes">Notes (optional)</label>
            <textarea id="contact-notes" rows={3} value={form.notes} onChange={(e) => setField({ notes: e.target.value })} />
          </div>

          <div className="resource-form-actions">
            <button className="btn btn-primary" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Saving…' : mode === 'edit' ? 'Save' : 'Create'}
            </button>
            <button
              className="btn"
              type="button"
              onClick={() => {
                setMode('none')
                setEditingRow(null)
              }}
              disabled={isSubmitting}
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {listError && <div className="panel-error">{listError}</div>}

      {!listError && (
        <div className="resource-table-wrap">
          <table className="resource-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Name</th>
                <th>Email</th>
                <th>Contact number</th>
                <th>City</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>{row.code}</td>
                  <td>{row.name}</td>
                  <td>{row.email ?? '—'}</td>
                  <td>{row.contactNumber ?? '—'}</td>
                  <td>{row.address.city}</td>
                  <td>
                    <ActiveBadge active={row.isActive} />
                  </td>
                  <td>
                    <ActionsMenu
                      items={[
                        { label: 'View', disabled: busyRowId === row.id, onClick: () => handleView(row) },
                        { label: 'Edit', onClick: () => openEdit(row) },
                      ]}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!isLoading && rows.length === 0 && <div className="panel-empty">No records yet.</div>}
          {isLoading && <div className="panel-empty">Loading…</div>}
        </div>
      )}

      <Drawer open={viewedContact !== null} onClose={() => setViewedContact(null)} title={`${singularize(title)} details`}>
        {viewedContact !== null && typeof viewedContact === 'object' && (
          <DetailGroup data={viewedContact as Record<string, unknown>} />
        )}
      </Drawer>
    </div>
  )
}
