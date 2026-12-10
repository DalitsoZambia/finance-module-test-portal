import { useEffect, useState, type FormEvent } from 'react'
import { listAccounts, type Account } from '../../../api/accounts'
import { ApiError } from '../../../api/client'
import { listCustomers, type Customer } from '../../../api/customers'
import {
  convertQuotationToInvoice,
  createQuotation,
  getQuotationPdf,
  listQuotations,
  type Invoice,
  type Quotation,
} from '../../../api/quotations'
import { listTaxCodes, type TaxCode } from '../../../api/taxCodes'
import { ActionsMenu } from '../../../components/ActionsMenu'
import { DetailGroup } from '../../../components/DetailView'
import { Drawer } from '../../../components/Drawer'
import { MultiSelectDropdown } from '../../../components/MultiSelectDropdown'
import { downloadBlob } from '../../../lib/downloadBlob'
import { formatMoney } from '../../../lib/money'
import '../../../components/resource-panel.css'

type QuoteLineForm = {
  description: string
  quantity: string
  unitPrice: string
  accountId: string
  taxCodeIds: string[]
}

function emptyQuoteLine(): QuoteLineForm {
  return { description: '', quantity: '1', unitPrice: '0', accountId: '', taxCodeIds: [] }
}

function QuotationStatusBadge({ status }: { status: number }) {
  const isConverted = status === 1
  return (
    <span className={`badge ${isConverted ? 'badge-active' : 'badge-inactive'}`}>
      {isConverted ? 'Converted' : 'Draft'}
    </span>
  )
}

export function QuotationsSection({ companyId, token }: { companyId: number; token: string }) {
  const [quotations, setQuotations] = useState<Quotation[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [listError, setListError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<number | null>(null)

  const [customers, setCustomers] = useState<Customer[]>([])
  const [accounts, setAccounts] = useState<Account[]>([])
  const [taxCodes, setTaxCodes] = useState<TaxCode[]>([])

  const [showCreate, setShowCreate] = useState(false)
  const [customerId, setCustomerId] = useState('')
  const [quotationDate, setQuotationDate] = useState('')
  const [expiryDate, setExpiryDate] = useState('')
  const [reference, setReference] = useState('')
  const [notes, setNotes] = useState('')
  const [lines, setLines] = useState<QuoteLineForm[]>([emptyQuoteLine()])
  const [formError, setFormError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [viewedQuotation, setViewedQuotation] = useState<Quotation | null>(null)

  const [convertingQuotation, setConvertingQuotation] = useState<Quotation | null>(null)
  const [invoiceDate, setInvoiceDate] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [convertError, setConvertError] = useState<string | null>(null)
  const [isConverting, setIsConverting] = useState(false)
  const [convertedInvoice, setConvertedInvoice] = useState<Invoice | null>(null)

  function refresh() {
    setIsLoading(true)
    listQuotations(companyId, token)
      .then((data) => {
        setQuotations(data)
        setIsLoading(false)
      })
      .catch((err) => {
        setListError(err instanceof ApiError ? err.message : 'Failed to load quotations.')
        setIsLoading(false)
      })
  }

  useEffect(() => {
    listQuotations(companyId, token)
      .then((data) => {
        setQuotations(data)
        setIsLoading(false)
      })
      .catch((err) => {
        setListError(err instanceof ApiError ? err.message : 'Failed to load quotations.')
        setIsLoading(false)
      })
    listCustomers(companyId, token).then(setCustomers).catch(() => setCustomers([]))
    listAccounts(companyId, token).then(setAccounts).catch(() => setAccounts([]))
    listTaxCodes(companyId, token).then(setTaxCodes).catch(() => setTaxCodes([]))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function updateLine(index: number, patch: Partial<QuoteLineForm>) {
    setLines((prev) => prev.map((line, i) => (i === index ? { ...line, ...patch } : line)))
  }

  function addLine() {
    setLines((prev) => [...prev, emptyQuoteLine()])
  }

  function removeLine(index: number) {
    setLines((prev) => prev.filter((_, i) => i !== index))
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setFormError(null)
    setIsSubmitting(true)
    try {
      await createQuotation(
        companyId,
        {
          customerId: Number(customerId),
          quotationDate,
          expiryDate,
          reference: reference.trim() || null,
          notes: notes.trim() || null,
          lines: lines.map((line) => ({
            description: line.description,
            quantity: Number(line.quantity) || 0,
            unitPrice: Number(line.unitPrice) || 0,
            accountId: Number(line.accountId),
            taxCodeIds: line.taxCodeIds.map(Number),
          })),
        },
        token,
      )
      setShowCreate(false)
      setCustomerId('')
      setQuotationDate('')
      setExpiryDate('')
      setReference('')
      setNotes('')
      setLines([emptyQuoteLine()])
      refresh()
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Failed to create quotation.')
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleDownloadPdf(quotation: Quotation) {
    setActionError(null)
    setBusyId(quotation.id)
    try {
      const blob = await getQuotationPdf(companyId, quotation.id, token)
      downloadBlob(blob, `${quotation.quotationNumber}.pdf`)
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Failed to download PDF.')
    } finally {
      setBusyId(null)
    }
  }

  function openConvertDrawer(quotation: Quotation) {
    setConvertingQuotation(quotation)
    setInvoiceDate('')
    setDueDate('')
    setConvertError(null)
    setConvertedInvoice(null)
  }

  async function handleConvert(event: FormEvent) {
    event.preventDefault()
    if (!convertingQuotation) return
    setConvertError(null)
    setIsConverting(true)
    try {
      const invoice = await convertQuotationToInvoice(
        companyId,
        convertingQuotation.id,
        { invoiceDate, dueDate },
        token,
      )
      setConvertedInvoice(invoice)
      refresh()
    } catch (err) {
      setConvertError(err instanceof ApiError ? err.message : 'Failed to convert to invoice.')
    } finally {
      setIsConverting(false)
    }
  }

  return (
    <div className="resource-panel">
      <div className="resource-panel-header">
        <div>
          <h2>Quotations</h2>
          <p>Create quotations for customers and convert accepted ones to invoices.</p>
        </div>
        <div className="resource-panel-toolbar">
          <button className="btn" type="button" onClick={refresh}>
            Refresh
          </button>
          <button className="btn btn-primary" type="button" onClick={() => setShowCreate((v) => !v)}>
            {showCreate ? 'Close' : 'New Quotation'}
          </button>
        </div>
      </div>

      {actionError && <div className="panel-error">{actionError}</div>}

      {showCreate && (
        <form className="resource-form" onSubmit={handleSubmit}>
          <h3>New Quotation</h3>
          {formError && <div className="panel-error">{formError}</div>}

          <div className="resource-form-grid">
            <div className="form-field">
              <label htmlFor="quote-customer">Customer</label>
              <select id="quote-customer" required value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
                <option value="">— select —</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code} — {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label htmlFor="quote-date">Quotation date</label>
              <input
                id="quote-date"
                type="date"
                required
                value={quotationDate}
                onChange={(e) => setQuotationDate(e.target.value)}
              />
            </div>
            <div className="form-field">
              <label htmlFor="quote-expiry">Expiry date</label>
              <input id="quote-expiry" type="date" required value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} />
            </div>
            <div className="form-field">
              <label htmlFor="quote-reference">Reference (optional)</label>
              <input id="quote-reference" value={reference} onChange={(e) => setReference(e.target.value)} />
            </div>
            <div className="form-field">
              <label htmlFor="quote-notes">Notes (optional)</label>
              <input id="quote-notes" value={notes} onChange={(e) => setNotes(e.target.value)} />
            </div>
          </div>

          <h3>Lines</h3>
          {lines.map((line, index) => (
            <div className="resource-form-grid" key={index}>
              <div className="form-field">
                <label htmlFor={`quote-line-description-${index}`}>Description</label>
                <input
                  id={`quote-line-description-${index}`}
                  required
                  value={line.description}
                  onChange={(e) => updateLine(index, { description: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor={`quote-line-quantity-${index}`}>Quantity</label>
                <input
                  id={`quote-line-quantity-${index}`}
                  type="number"
                  step="0.01"
                  required
                  value={line.quantity}
                  onChange={(e) => updateLine(index, { quantity: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor={`quote-line-unit-price-${index}`}>Unit price</label>
                <input
                  id={`quote-line-unit-price-${index}`}
                  type="number"
                  step="0.01"
                  required
                  value={line.unitPrice}
                  onChange={(e) => updateLine(index, { unitPrice: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor={`quote-line-account-${index}`}>Account</label>
                <select
                  id={`quote-line-account-${index}`}
                  required
                  value={line.accountId}
                  onChange={(e) => updateLine(index, { accountId: e.target.value })}
                >
                  <option value="">— select —</option>
                  {accounts.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.code} — {a.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-field">
                <label htmlFor={`quote-line-tax-codes-${index}`}>Tax codes (optional)</label>
                <MultiSelectDropdown
                  id={`quote-line-tax-codes-${index}`}
                  options={taxCodes.map((t) => ({ value: String(t.id), label: `${t.code} — ${t.name}` }))}
                  selected={line.taxCodeIds}
                  onChange={(values) => updateLine(index, { taxCodeIds: values })}
                />
              </div>
              <div className="form-field">
                <label>&nbsp;</label>
                <button
                  className="btn btn-sm btn-danger"
                  type="button"
                  disabled={lines.length === 1}
                  onClick={() => removeLine(index)}
                >
                  Remove line
                </button>
              </div>
            </div>
          ))}

          <div className="resource-form-actions">
            <button className="btn btn-sm" type="button" onClick={addLine}>
              + Add line
            </button>
          </div>

          <div className="resource-form-actions">
            <button className="btn btn-primary" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Creating…' : 'Create quotation'}
            </button>
            <button className="btn" type="button" onClick={() => setShowCreate(false)} disabled={isSubmitting}>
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
                <th>Quotation #</th>
                <th>Customer</th>
                <th>Date</th>
                <th>Expiry</th>
                <th>Total</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {quotations.map((q) => (
                <tr key={q.id}>
                  <td>{q.quotationNumber}</td>
                  <td>
                    {q.customerCode} — {q.customerName}
                  </td>
                  <td>{q.quotationDate}</td>
                  <td>{q.expiryDate}</td>
                  <td>{formatMoney(q.total)}</td>
                  <td>
                    <QuotationStatusBadge status={q.status} />
                  </td>
                  <td>
                    <ActionsMenu
                      items={[
                        { label: 'View', onClick: () => setViewedQuotation(q) },
                        {
                          label: 'Download PDF',
                          disabled: busyId === q.id,
                          onClick: () => handleDownloadPdf(q),
                        },
                        ...(q.convertedToInvoiceId === null
                          ? [{ label: 'Convert to invoice', onClick: () => openConvertDrawer(q) }]
                          : []),
                      ]}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!isLoading && quotations.length === 0 && <div className="panel-empty">No quotations yet.</div>}
          {isLoading && <div className="panel-empty">Loading…</div>}
        </div>
      )}

      <Drawer
        open={viewedQuotation !== null}
        onClose={() => setViewedQuotation(null)}
        title={`Quotation ${viewedQuotation?.quotationNumber ?? ''}`}
      >
        {viewedQuotation !== null && <DetailGroup data={viewedQuotation as unknown as Record<string, unknown>} />}
      </Drawer>

      <Drawer
        open={convertingQuotation !== null}
        onClose={() => setConvertingQuotation(null)}
        title={`Convert ${convertingQuotation?.quotationNumber ?? ''} to invoice`}
      >
        {convertingQuotation && !convertedInvoice && (
          <form className="resource-form" onSubmit={handleConvert}>
            {convertError && <div className="panel-error">{convertError}</div>}
            <div className="form-field">
              <label htmlFor="convert-invoice-date">Invoice date</label>
              <input
                id="convert-invoice-date"
                type="date"
                required
                value={invoiceDate}
                onChange={(e) => setInvoiceDate(e.target.value)}
              />
            </div>
            <div className="form-field">
              <label htmlFor="convert-due-date">Due date</label>
              <input id="convert-due-date" type="date" required value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            </div>
            <div className="resource-form-actions">
              <button className="btn btn-primary" type="submit" disabled={isConverting}>
                {isConverting ? 'Converting…' : 'Convert'}
              </button>
              <button className="btn" type="button" onClick={() => setConvertingQuotation(null)} disabled={isConverting}>
                Cancel
              </button>
            </div>
          </form>
        )}

        {convertedInvoice && (
          <div>
            <p className="hint">Converted to invoice {convertedInvoice.invoiceNumber}.</p>
            <DetailGroup data={convertedInvoice as unknown as Record<string, unknown>} />
            <div className="resource-form-actions" style={{ marginTop: 14 }}>
              <button className="btn" type="button" onClick={() => setConvertingQuotation(null)}>
                Close
              </button>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  )
}
