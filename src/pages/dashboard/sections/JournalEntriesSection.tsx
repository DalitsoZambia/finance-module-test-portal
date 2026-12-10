import { useEffect, useState, type FormEvent } from 'react'
import { listAccounts, type Account } from '../../../api/accounts'
import { ApiError } from '../../../api/client'
import { ActionsMenu } from '../../../components/ActionsMenu'
import { DetailGroup } from '../../../components/DetailView'
import { Drawer } from '../../../components/Drawer'
import { MultiSelectDropdown } from '../../../components/MultiSelectDropdown'
import {
  createJournalEntry,
  createOpeningBalances,
  listJournalEntries,
  postJournalEntry,
  reverseJournalEntry,
  type JournalEntry,
} from '../../../api/journalEntries'
import { listJournals, type Journal } from '../../../api/journals'
import { listTaxCodes, type TaxCode } from '../../../api/taxCodes'
import '../../../components/resource-panel.css'

type LineForm = {
  accountId: string
  debit: string
  credit: string
  description: string
  partyType: string
  partyId: string
  taxCodeIds: string[]
}

function emptyLine(): LineForm {
  return { accountId: '', debit: '0', credit: '0', description: '', partyType: '', partyId: '', taxCodeIds: [] }
}

type OpeningBalanceLineForm = {
  accountCode: string
  debit: string
  credit: string
  partyType: string
  partyId: string
}

function emptyOpeningBalanceLine(): OpeningBalanceLineForm {
  return { accountCode: '', debit: '0', credit: '0', partyType: '', partyId: '' }
}

export function JournalEntriesSection({ companyId, token }: { companyId: number; token: string }) {
  const [entries, setEntries] = useState<JournalEntry[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [listError, setListError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<number | null>(null)
  const [viewedEntry, setViewedEntry] = useState<JournalEntry | null>(null)

  const [journals, setJournals] = useState<Journal[]>([])
  const [accounts, setAccounts] = useState<Account[]>([])
  const [taxCodes, setTaxCodes] = useState<TaxCode[]>([])

  const [mode, setMode] = useState<'none' | 'standard' | 'opening-balances'>('none')
  const [journalId, setJournalId] = useState('')
  const [description, setDescription] = useState('')
  const [reference, setReference] = useState('')
  const [lines, setLines] = useState<LineForm[]>([emptyLine()])
  const [formError, setFormError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [asOf, setAsOf] = useState('')
  const [obLines, setObLines] = useState<OpeningBalanceLineForm[]>([emptyOpeningBalanceLine()])
  const [obFormError, setObFormError] = useState<string | null>(null)
  const [isSubmittingOb, setIsSubmittingOb] = useState(false)

  function refresh() {
    setIsLoading(true)
    listJournalEntries(companyId, token)
      .then((data) => {
        setEntries(data)
        setIsLoading(false)
      })
      .catch((err) => {
        setListError(err instanceof ApiError ? err.message : 'Failed to load journal entries.')
        setIsLoading(false)
      })
  }

  useEffect(() => {
    listJournalEntries(companyId, token)
      .then((data) => {
        setEntries(data)
        setIsLoading(false)
      })
      .catch((err) => {
        setListError(err instanceof ApiError ? err.message : 'Failed to load journal entries.')
        setIsLoading(false)
      })
    listJournals(companyId, token).then(setJournals).catch(() => setJournals([]))
    listAccounts(companyId, token).then(setAccounts).catch(() => setAccounts([]))
    listTaxCodes(companyId, token).then(setTaxCodes).catch(() => setTaxCodes([]))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function updateLine(index: number, patch: Partial<LineForm>) {
    setLines((prev) => prev.map((line, i) => (i === index ? { ...line, ...patch } : line)))
  }

  function addLine() {
    setLines((prev) => [...prev, emptyLine()])
  }

  function removeLine(index: number) {
    setLines((prev) => prev.filter((_, i) => i !== index))
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setFormError(null)
    setIsSubmitting(true)
    try {
      await createJournalEntry(
        companyId,
        {
          journalId: Number(journalId),
          description,
          reference: reference.trim() || null,
          lines: lines.map((line) => ({
            accountId: Number(line.accountId),
            debit: Number(line.debit) || 0,
            credit: Number(line.credit) || 0,
            description: line.description.trim() || null,
            partyType: line.partyType === '' ? null : Number(line.partyType),
            partyId: line.partyId === '' ? null : Number(line.partyId),
            taxCodeIds: line.taxCodeIds.map(Number),
          })),
        },
        token,
      )
      setMode('none')
      setJournalId('')
      setDescription('')
      setReference('')
      setLines([emptyLine()])
      refresh()
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Failed to create journal entry.')
    } finally {
      setIsSubmitting(false)
    }
  }

  function updateObLine(index: number, patch: Partial<OpeningBalanceLineForm>) {
    setObLines((prev) => prev.map((line, i) => (i === index ? { ...line, ...patch } : line)))
  }

  function addObLine() {
    setObLines((prev) => [...prev, emptyOpeningBalanceLine()])
  }

  function removeObLine(index: number) {
    setObLines((prev) => prev.filter((_, i) => i !== index))
  }

  async function handleSubmitOpeningBalances(event: FormEvent) {
    event.preventDefault()
    setObFormError(null)
    setIsSubmittingOb(true)
    try {
      await createOpeningBalances(
        companyId,
        {
          asOf: asOf || null,
          lines: obLines.map((line) => ({
            accountCode: line.accountCode,
            debit: Number(line.debit) || 0,
            credit: Number(line.credit) || 0,
            partyType: line.partyType === '' ? null : Number(line.partyType),
            partyId: line.partyId === '' ? null : Number(line.partyId),
          })),
        },
        token,
      )
      setMode('none')
      setAsOf('')
      setObLines([emptyOpeningBalanceLine()])
      refresh()
    } catch (err) {
      setObFormError(err instanceof ApiError ? err.message : 'Failed to record opening balances.')
    } finally {
      setIsSubmittingOb(false)
    }
  }

  async function handlePost(entry: JournalEntry) {
    setActionError(null)
    setBusyId(entry.id)
    try {
      await postJournalEntry(companyId, entry.id, token)
      refresh()
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Failed to post entry.')
    } finally {
      setBusyId(null)
    }
  }

  async function handleReverse(entry: JournalEntry) {
    setActionError(null)
    setBusyId(entry.id)
    try {
      await reverseJournalEntry(companyId, entry.id, token)
      refresh()
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Failed to reverse entry.')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="resource-panel">
      <div className="resource-panel-header">
        <div>
          <h2>Journal Entries</h2>
          <p>Create, post, and reverse double-entry journal entries.</p>
        </div>
        <div className="resource-panel-toolbar">
          <button className="btn" type="button" onClick={refresh}>
            Refresh
          </button>
          <button
            className="btn"
            type="button"
            onClick={() => setMode(mode === 'opening-balances' ? 'none' : 'opening-balances')}
          >
            {mode === 'opening-balances' ? 'Close' : 'Record Opening Balances'}
          </button>
          <button
            className="btn btn-primary"
            type="button"
            onClick={() => setMode(mode === 'standard' ? 'none' : 'standard')}
          >
            {mode === 'standard' ? 'Close' : 'New Journal Entry'}
          </button>
        </div>
      </div>

      {actionError && <div className="panel-error">{actionError}</div>}

      {mode === 'opening-balances' && (
        <form className="resource-form" onSubmit={handleSubmitOpeningBalances}>
          <h3>Record Opening Balances</h3>
          <p className="hint">
            Sets the opening balance for one or more accounts as of a given date, referenced by account code.
          </p>
          {obFormError && <div className="panel-error">{obFormError}</div>}

          <div className="resource-form-grid">
            <div className="form-field">
              <label htmlFor="ob-as-of">As of (optional)</label>
              <input id="ob-as-of" type="date" value={asOf} onChange={(e) => setAsOf(e.target.value)} />
            </div>
          </div>

          <h3>Lines</h3>
          {obLines.map((line, index) => (
            <div className="resource-form-grid" key={index}>
              <div className="form-field">
                <label htmlFor={`ob-line-account-${index}`}>Account</label>
                <select
                  id={`ob-line-account-${index}`}
                  required
                  value={line.accountCode}
                  onChange={(e) => updateObLine(index, { accountCode: e.target.value })}
                >
                  <option value="">— select —</option>
                  {accounts.map((a) => (
                    <option key={a.id} value={a.code}>
                      {a.code} — {a.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-field">
                <label htmlFor={`ob-line-debit-${index}`}>Debit</label>
                <input
                  id={`ob-line-debit-${index}`}
                  type="number"
                  step="0.01"
                  value={line.debit}
                  onChange={(e) => updateObLine(index, { debit: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor={`ob-line-credit-${index}`}>Credit</label>
                <input
                  id={`ob-line-credit-${index}`}
                  type="number"
                  step="0.01"
                  value={line.credit}
                  onChange={(e) => updateObLine(index, { credit: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor={`ob-line-party-type-${index}`}>Party type (optional)</label>
                <input
                  id={`ob-line-party-type-${index}`}
                  type="number"
                  value={line.partyType}
                  onChange={(e) => updateObLine(index, { partyType: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor={`ob-line-party-id-${index}`}>Party ID (optional)</label>
                <input
                  id={`ob-line-party-id-${index}`}
                  type="number"
                  value={line.partyId}
                  onChange={(e) => updateObLine(index, { partyId: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label>&nbsp;</label>
                <button
                  className="btn btn-sm btn-danger"
                  type="button"
                  disabled={obLines.length === 1}
                  onClick={() => removeObLine(index)}
                >
                  Remove line
                </button>
              </div>
            </div>
          ))}

          <div className="resource-form-actions">
            <button className="btn btn-sm" type="button" onClick={addObLine}>
              + Add line
            </button>
          </div>

          <div className="resource-form-actions">
            <button className="btn btn-primary" type="submit" disabled={isSubmittingOb}>
              {isSubmittingOb ? 'Recording…' : 'Record opening balances'}
            </button>
            <button className="btn" type="button" onClick={() => setMode('none')} disabled={isSubmittingOb}>
              Cancel
            </button>
          </div>
        </form>
      )}

      {mode === 'standard' && (
        <form className="resource-form" onSubmit={handleSubmit}>
          <h3>New Journal Entry</h3>
          {formError && <div className="panel-error">{formError}</div>}

          <div className="resource-form-grid">
            <div className="form-field">
              <label htmlFor="je-journal">Journal</label>
              <select id="je-journal" required value={journalId} onChange={(e) => setJournalId(e.target.value)}>
                <option value="">— select —</option>
                {journals.map((j) => (
                  <option key={j.id} value={j.id}>
                    {j.code} — {j.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label htmlFor="je-description">Description</label>
              <input id="je-description" required value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
            <div className="form-field">
              <label htmlFor="je-reference">Reference (optional)</label>
              <input id="je-reference" value={reference} onChange={(e) => setReference(e.target.value)} />
            </div>
          </div>

          <h3>Lines</h3>
          {lines.map((line, index) => (
            <div className="resource-form-grid" key={index}>
              <div className="form-field">
                <label htmlFor={`je-line-account-${index}`}>Account</label>
                <select
                  id={`je-line-account-${index}`}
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
                <label htmlFor={`je-line-debit-${index}`}>Debit</label>
                <input
                  id={`je-line-debit-${index}`}
                  type="number"
                  step="0.01"
                  value={line.debit}
                  onChange={(e) => updateLine(index, { debit: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor={`je-line-credit-${index}`}>Credit</label>
                <input
                  id={`je-line-credit-${index}`}
                  type="number"
                  step="0.01"
                  value={line.credit}
                  onChange={(e) => updateLine(index, { credit: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor={`je-line-description-${index}`}>Description (optional)</label>
                <input
                  id={`je-line-description-${index}`}
                  value={line.description}
                  onChange={(e) => updateLine(index, { description: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor={`je-line-party-type-${index}`}>Party type (optional)</label>
                <input
                  id={`je-line-party-type-${index}`}
                  type="number"
                  value={line.partyType}
                  onChange={(e) => updateLine(index, { partyType: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor={`je-line-party-id-${index}`}>Party ID (optional)</label>
                <input
                  id={`je-line-party-id-${index}`}
                  type="number"
                  value={line.partyId}
                  onChange={(e) => updateLine(index, { partyId: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor={`je-line-tax-codes-${index}`}>Tax codes (optional)</label>
                <MultiSelectDropdown
                  id={`je-line-tax-codes-${index}`}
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
              {isSubmitting ? 'Creating…' : 'Create entry'}
            </button>
            <button className="btn" type="button" onClick={() => setMode('none')} disabled={isSubmitting}>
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
                <th>Entry #</th>
                <th>Journal</th>
                <th>Date</th>
                <th>Description</th>
                <th>Status</th>
                <th>Posted at</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry) => (
                <tr key={entry.id}>
                  <td>{entry.entryNumber ?? `#${entry.id}`}</td>
                  <td>{entry.journalCode}</td>
                  <td>{entry.entryDate}</td>
                  <td>{entry.description}</td>
                  <td>{entry.status}</td>
                  <td>{entry.postedAt ?? '—'}</td>
                  <td>
                    <ActionsMenu
                      items={[
                        { label: 'View', onClick: () => setViewedEntry(entry) },
                        { label: 'Post', disabled: busyId === entry.id, onClick: () => handlePost(entry) },
                        {
                          label: 'Reverse',
                          variant: 'danger',
                          disabled: busyId === entry.id,
                          onClick: () => handleReverse(entry),
                        },
                      ]}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!isLoading && entries.length === 0 && <div className="panel-empty">No journal entries yet.</div>}
          {isLoading && <div className="panel-empty">Loading…</div>}
        </div>
      )}

      <Drawer
        open={viewedEntry !== null}
        onClose={() => setViewedEntry(null)}
        title={`Journal entry ${viewedEntry?.entryNumber ?? `#${viewedEntry?.id ?? ''}`}`}
      >
        {viewedEntry !== null && <DetailGroup data={viewedEntry as unknown as Record<string, unknown>} />}
      </Drawer>
    </div>
  )
}
