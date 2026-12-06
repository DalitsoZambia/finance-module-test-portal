import { useEffect, useState, type FormEvent } from 'react'
import { listAccounts, type Account } from '../../../api/accounts'
import {
  completeBankReconciliation,
  createBankReconciliation,
  createEntryForLine,
  getBankReconciliation,
  listBankReconciliations,
  matchBankReconciliationLine,
  undoCreatedEntry,
  unmatchBankReconciliationLine,
  type BankReconciliation,
  type BankReconciliationLine,
} from '../../../api/bankReconciliations'
import { ApiError } from '../../../api/client'
import { ActionsMenu, type ActionMenuItem } from '../../../components/ActionsMenu'
import { Drawer } from '../../../components/Drawer'
import { formatMoney } from '../../../lib/money'
import '../../../components/resource-panel.css'

type ReconLineForm = {
  statementDate: string
  description: string
  amount: string
  referenceNumber: string
}

function emptyReconLine(): ReconLineForm {
  return { statementDate: '', description: '', amount: '0', referenceNumber: '' }
}

function StatusBadge({ status }: { status: number }) {
  const isCompleted = status === 1
  return (
    <span className={`badge ${isCompleted ? 'badge-active' : 'badge-inactive'}`}>
      {isCompleted ? 'Completed' : 'In Progress'}
    </span>
  )
}

export function BankReconciliationsSection({ companyId, token }: { companyId: number; token: string }) {
  const [reconciliations, setReconciliations] = useState<BankReconciliation[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [listError, setListError] = useState<string | null>(null)
  const [accounts, setAccounts] = useState<Account[]>([])

  const [view, setView] = useState<'list' | 'create' | 'detail'>('list')
  const [selected, setSelected] = useState<BankReconciliation | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [busyLineId, setBusyLineId] = useState<number | null>(null)
  const [isCompleting, setIsCompleting] = useState(false)

  const [accountId, setAccountId] = useState('')
  const [periodStart, setPeriodStart] = useState('')
  const [periodEnd, setPeriodEnd] = useState('')
  const [openingBalance, setOpeningBalance] = useState('0')
  const [statementEndingBalance, setStatementEndingBalance] = useState('0')
  const [reconLines, setReconLines] = useState<ReconLineForm[]>([emptyReconLine()])
  const [formError, setFormError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [actionDrawer, setActionDrawer] = useState<{ line: BankReconciliationLine; type: 'match' | 'create-entry' } | null>(
    null,
  )
  const [matchLedgerLineId, setMatchLedgerLineId] = useState('')
  const [entryOffsetAccountId, setEntryOffsetAccountId] = useState('')
  const [entryDescription, setEntryDescription] = useState('')
  const [drawerError, setDrawerError] = useState<string | null>(null)
  const [isSubmittingDrawer, setIsSubmittingDrawer] = useState(false)

  function refreshList() {
    setIsLoading(true)
    listBankReconciliations(companyId, token)
      .then((data) => {
        setReconciliations(data)
        setIsLoading(false)
      })
      .catch((err) => {
        setListError(err instanceof ApiError ? err.message : 'Failed to load bank reconciliations.')
        setIsLoading(false)
      })
  }

  useEffect(() => {
    listBankReconciliations(companyId, token)
      .then((data) => {
        setReconciliations(data)
        setIsLoading(false)
      })
      .catch((err) => {
        setListError(err instanceof ApiError ? err.message : 'Failed to load bank reconciliations.')
        setIsLoading(false)
      })
    listAccounts(companyId, token).then(setAccounts).catch(() => setAccounts([]))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function updateReconLine(index: number, patch: Partial<ReconLineForm>) {
    setReconLines((prev) => prev.map((line, i) => (i === index ? { ...line, ...patch } : line)))
  }

  function addReconLine() {
    setReconLines((prev) => [...prev, emptyReconLine()])
  }

  function removeReconLine(index: number) {
    setReconLines((prev) => prev.filter((_, i) => i !== index))
  }

  async function handleCreateSubmit(event: FormEvent) {
    event.preventDefault()
    setFormError(null)
    setIsSubmitting(true)
    try {
      const created = await createBankReconciliation(
        companyId,
        {
          accountId: Number(accountId),
          periodStart,
          periodEnd,
          openingBalance: Number(openingBalance) || 0,
          statementEndingBalance: Number(statementEndingBalance) || 0,
          lines: reconLines.map((line) => ({
            statementDate: line.statementDate,
            description: line.description,
            amount: Number(line.amount) || 0,
            referenceNumber: line.referenceNumber.trim() || null,
          })),
        },
        token,
      )
      setAccountId('')
      setPeriodStart('')
      setPeriodEnd('')
      setOpeningBalance('0')
      setStatementEndingBalance('0')
      setReconLines([emptyReconLine()])
      setSelected(created)
      setView('detail')
      refreshList()
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Failed to create bank reconciliation.')
    } finally {
      setIsSubmitting(false)
    }
  }

  function openDetail(reconciliation: BankReconciliation) {
    setSelected(reconciliation)
    setActionError(null)
    setView('detail')
  }

  function refreshDetail() {
    if (!selected) return
    getBankReconciliation(companyId, selected.id, token)
      .then((data) => setSelected(data))
      .catch((err) => setActionError(err instanceof ApiError ? err.message : 'Failed to refresh reconciliation.'))
  }

  function openMatchDrawer(line: BankReconciliationLine) {
    setMatchLedgerLineId('')
    setDrawerError(null)
    setActionDrawer({ line, type: 'match' })
  }

  function openCreateEntryDrawer(line: BankReconciliationLine) {
    setEntryOffsetAccountId('')
    setEntryDescription(line.description)
    setDrawerError(null)
    setActionDrawer({ line, type: 'create-entry' })
  }

  async function handleSubmitMatch(event: FormEvent) {
    event.preventDefault()
    if (!selected || !actionDrawer) return
    setDrawerError(null)
    setIsSubmittingDrawer(true)
    try {
      const updated = await matchBankReconciliationLine(
        companyId,
        selected.id,
        actionDrawer.line.id,
        { journalEntryLineId: Number(matchLedgerLineId) },
        token,
      )
      setSelected(updated)
      setActionDrawer(null)
    } catch (err) {
      setDrawerError(err instanceof ApiError ? err.message : 'Failed to match line.')
    } finally {
      setIsSubmittingDrawer(false)
    }
  }

  async function handleSubmitCreateEntry(event: FormEvent) {
    event.preventDefault()
    if (!selected || !actionDrawer) return
    setDrawerError(null)
    setIsSubmittingDrawer(true)
    try {
      const updated = await createEntryForLine(
        companyId,
        selected.id,
        actionDrawer.line.id,
        { offsetAccountId: Number(entryOffsetAccountId), description: entryDescription },
        token,
      )
      setSelected(updated)
      setActionDrawer(null)
    } catch (err) {
      setDrawerError(err instanceof ApiError ? err.message : 'Failed to create entry.')
    } finally {
      setIsSubmittingDrawer(false)
    }
  }

  async function handleUnmatch(line: BankReconciliationLine) {
    if (!selected) return
    setActionError(null)
    setBusyLineId(line.id)
    try {
      const updated = await unmatchBankReconciliationLine(companyId, selected.id, line.id, token)
      setSelected(updated)
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Failed to unmatch line.')
    } finally {
      setBusyLineId(null)
    }
  }

  async function handleUndoCreatedEntry(line: BankReconciliationLine) {
    if (!selected) return
    setActionError(null)
    setBusyLineId(line.id)
    try {
      const updated = await undoCreatedEntry(companyId, selected.id, line.id, token)
      setSelected(updated)
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Failed to undo the created entry.')
    } finally {
      setBusyLineId(null)
    }
  }

  async function handleComplete() {
    if (!selected) return
    setActionError(null)
    setIsCompleting(true)
    try {
      const updated = await completeBankReconciliation(companyId, selected.id, token)
      setSelected(updated)
      refreshList()
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Failed to complete reconciliation.')
    } finally {
      setIsCompleting(false)
    }
  }

  function buildLineMenuItems(line: BankReconciliationLine): ActionMenuItem[] {
    const busy = busyLineId === line.id
    if (line.createdJournalEntryId !== null) {
      return [{ label: 'Undo created entry', variant: 'danger', disabled: busy, onClick: () => handleUndoCreatedEntry(line) }]
    }
    if (line.matchedJournalEntryLineId !== null) {
      return [{ label: 'Unmatch', variant: 'danger', disabled: busy, onClick: () => handleUnmatch(line) }]
    }
    return [
      { label: 'Match to ledger line', disabled: busy, onClick: () => openMatchDrawer(line) },
      { label: 'Create entry', disabled: busy, onClick: () => openCreateEntryDrawer(line) },
    ]
  }

  if (view === 'detail' && selected) {
    return (
      <div className="resource-panel">
        <div className="resource-panel-header">
          <div>
            <h2>
              Reconciliation — {selected.accountCode} {selected.accountName}
            </h2>
            <p>
              {selected.periodStart} to {selected.periodEnd} · <StatusBadge status={selected.status} />
            </p>
          </div>
          <div className="resource-panel-toolbar">
            <button
              className="btn"
              type="button"
              onClick={() => {
                setView('list')
                setSelected(null)
              }}
            >
              Back to list
            </button>
            <button className="btn" type="button" onClick={refreshDetail}>
              Refresh
            </button>
            <button
              className="btn btn-primary"
              type="button"
              disabled={isCompleting || selected.status === 1}
              onClick={handleComplete}
            >
              {isCompleting ? 'Completing…' : 'Complete reconciliation'}
            </button>
          </div>
        </div>

        {actionError && <div className="panel-error">{actionError}</div>}

        <div className="detail-group">
          <div className="detail-field">
            <div className="detail-field-label">Opening balance</div>
            <div className="detail-field-value">{formatMoney(selected.openingBalance, selected.currencyCode)}</div>
          </div>
          <div className="detail-field">
            <div className="detail-field-label">Statement ending balance</div>
            <div className="detail-field-value">
              {formatMoney(selected.statementEndingBalance, selected.currencyCode)}
            </div>
          </div>
          <div className="detail-field">
            <div className="detail-field-label">Reconciled balance</div>
            <div className="detail-field-value">{formatMoney(selected.reconciledBalance, selected.currencyCode)}</div>
          </div>
          <div className="detail-field">
            <div className="detail-field-label">Difference</div>
            <div className="detail-field-value">{formatMoney(selected.difference, selected.currencyCode)}</div>
          </div>
        </div>

        <h3>Statement lines</h3>
        <div className="resource-table-wrap">
          <table className="resource-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Description</th>
                <th>Amount</th>
                <th>Reference</th>
                <th>Matched</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {selected.lines.map((line) => (
                <tr key={line.id}>
                  <td>{line.statementDate}</td>
                  <td>{line.description}</td>
                  <td>{formatMoney(line.amount, selected.currencyCode)}</td>
                  <td>{line.referenceNumber ?? '—'}</td>
                  <td>
                    <span className={`badge ${line.isMatched ? 'badge-active' : 'badge-inactive'}`}>
                      {line.isMatched ? 'Yes' : 'No'}
                    </span>
                  </td>
                  <td>
                    <ActionsMenu items={buildLineMenuItems(line)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h3>Outstanding ledger lines</h3>
        <p className="hint">Posted activity in this period the statement hasn't accounted for yet.</p>
        <div className="resource-table-wrap">
          <table className="resource-table">
            <thead>
              <tr>
                <th>Entry date</th>
                <th>Entry #</th>
                <th>Description</th>
                <th>Debit</th>
                <th>Credit</th>
              </tr>
            </thead>
            <tbody>
              {selected.outstandingLedgerLines.map((line) => (
                <tr key={line.journalEntryLineId}>
                  <td>{line.entryDate}</td>
                  <td>{line.entryNumber ?? '—'}</td>
                  <td>{line.description ?? '—'}</td>
                  <td>{formatMoney(line.debit, selected.currencyCode)}</td>
                  <td>{formatMoney(line.credit, selected.currencyCode)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {selected.outstandingLedgerLines.length === 0 && (
            <div className="panel-empty">No outstanding ledger lines.</div>
          )}
        </div>

        <Drawer
          open={actionDrawer?.type === 'match'}
          onClose={() => setActionDrawer(null)}
          title="Match statement line"
        >
          {actionDrawer && (
            <form className="resource-form" onSubmit={handleSubmitMatch}>
              <p className="hint">
                {actionDrawer.line.statementDate} — {actionDrawer.line.description} (
                {formatMoney(actionDrawer.line.amount, selected.currencyCode)})
              </p>
              {drawerError && <div className="panel-error">{drawerError}</div>}
              <div className="form-field">
                <label htmlFor="match-ledger-line">Ledger line</label>
                <select
                  id="match-ledger-line"
                  required
                  value={matchLedgerLineId}
                  onChange={(e) => setMatchLedgerLineId(e.target.value)}
                >
                  <option value="">— select —</option>
                  {selected.outstandingLedgerLines.map((l) => (
                    <option key={l.journalEntryLineId} value={l.journalEntryLineId}>
                      {l.entryNumber ?? `#${l.journalEntryLineId}`} — {l.description ?? ''} (Dr{' '}
                      {formatMoney(l.debit, selected.currencyCode)} / Cr {formatMoney(l.credit, selected.currencyCode)})
                    </option>
                  ))}
                </select>
              </div>
              <div className="resource-form-actions">
                <button className="btn btn-primary" type="submit" disabled={isSubmittingDrawer}>
                  {isSubmittingDrawer ? 'Matching…' : 'Match'}
                </button>
                <button className="btn" type="button" onClick={() => setActionDrawer(null)} disabled={isSubmittingDrawer}>
                  Cancel
                </button>
              </div>
            </form>
          )}
        </Drawer>

        <Drawer
          open={actionDrawer?.type === 'create-entry'}
          onClose={() => setActionDrawer(null)}
          title="Create journal entry"
        >
          {actionDrawer && (
            <form className="resource-form" onSubmit={handleSubmitCreateEntry}>
              <p className="hint">
                {actionDrawer.line.statementDate} — {actionDrawer.line.description} (
                {formatMoney(actionDrawer.line.amount, selected.currencyCode)})
              </p>
              {drawerError && <div className="panel-error">{drawerError}</div>}
              <div className="form-field">
                <label htmlFor="entry-offset-account">Offset account</label>
                <select
                  id="entry-offset-account"
                  required
                  value={entryOffsetAccountId}
                  onChange={(e) => setEntryOffsetAccountId(e.target.value)}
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
                <label htmlFor="entry-description">Description</label>
                <input
                  id="entry-description"
                  required
                  value={entryDescription}
                  onChange={(e) => setEntryDescription(e.target.value)}
                />
              </div>
              <div className="resource-form-actions">
                <button className="btn btn-primary" type="submit" disabled={isSubmittingDrawer}>
                  {isSubmittingDrawer ? 'Creating…' : 'Create entry'}
                </button>
                <button className="btn" type="button" onClick={() => setActionDrawer(null)} disabled={isSubmittingDrawer}>
                  Cancel
                </button>
              </div>
            </form>
          )}
        </Drawer>
      </div>
    )
  }

  return (
    <div className="resource-panel">
      <div className="resource-panel-header">
        <div>
          <h2>Bank Reconciliations</h2>
          <p>Reconcile a bank statement against the posted ledger activity for an account.</p>
        </div>
        <div className="resource-panel-toolbar">
          <button className="btn" type="button" onClick={refreshList}>
            Refresh
          </button>
          <button
            className="btn btn-primary"
            type="button"
            onClick={() => setView(view === 'create' ? 'list' : 'create')}
          >
            {view === 'create' ? 'Close' : 'New Reconciliation'}
          </button>
        </div>
      </div>

      {view === 'create' && (
        <form className="resource-form" onSubmit={handleCreateSubmit}>
          <h3>New Bank Reconciliation</h3>
          {formError && <div className="panel-error">{formError}</div>}

          <div className="resource-form-grid">
            <div className="form-field">
              <label htmlFor="recon-account">Account</label>
              <select id="recon-account" required value={accountId} onChange={(e) => setAccountId(e.target.value)}>
                <option value="">— select —</option>
                {accounts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.code} — {a.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label htmlFor="recon-period-start">Period start</label>
              <input
                id="recon-period-start"
                type="date"
                required
                value={periodStart}
                onChange={(e) => setPeriodStart(e.target.value)}
              />
            </div>
            <div className="form-field">
              <label htmlFor="recon-period-end">Period end</label>
              <input
                id="recon-period-end"
                type="date"
                required
                value={periodEnd}
                onChange={(e) => setPeriodEnd(e.target.value)}
              />
            </div>
            <div className="form-field">
              <label htmlFor="recon-opening-balance">Opening balance</label>
              <input
                id="recon-opening-balance"
                type="number"
                step="0.01"
                required
                value={openingBalance}
                onChange={(e) => setOpeningBalance(e.target.value)}
              />
            </div>
            <div className="form-field">
              <label htmlFor="recon-statement-ending-balance">Statement ending balance</label>
              <input
                id="recon-statement-ending-balance"
                type="number"
                step="0.01"
                required
                value={statementEndingBalance}
                onChange={(e) => setStatementEndingBalance(e.target.value)}
              />
            </div>
          </div>

          <h3>Statement lines</h3>
          {reconLines.map((line, index) => (
            <div className="resource-form-grid" key={index}>
              <div className="form-field">
                <label htmlFor={`recon-line-date-${index}`}>Statement date</label>
                <input
                  id={`recon-line-date-${index}`}
                  type="date"
                  required
                  value={line.statementDate}
                  onChange={(e) => updateReconLine(index, { statementDate: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor={`recon-line-description-${index}`}>Description</label>
                <input
                  id={`recon-line-description-${index}`}
                  required
                  value={line.description}
                  onChange={(e) => updateReconLine(index, { description: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label htmlFor={`recon-line-amount-${index}`}>Amount</label>
                <input
                  id={`recon-line-amount-${index}`}
                  type="number"
                  step="0.01"
                  required
                  value={line.amount}
                  onChange={(e) => updateReconLine(index, { amount: e.target.value })}
                />
                <span className="hint">Negative for money out, positive for money in.</span>
              </div>
              <div className="form-field">
                <label htmlFor={`recon-line-reference-${index}`}>Reference (optional)</label>
                <input
                  id={`recon-line-reference-${index}`}
                  value={line.referenceNumber}
                  onChange={(e) => updateReconLine(index, { referenceNumber: e.target.value })}
                />
              </div>
              <div className="form-field">
                <label>&nbsp;</label>
                <button
                  className="btn btn-sm btn-danger"
                  type="button"
                  disabled={reconLines.length === 1}
                  onClick={() => removeReconLine(index)}
                >
                  Remove line
                </button>
              </div>
            </div>
          ))}

          <div className="resource-form-actions">
            <button className="btn btn-sm" type="button" onClick={addReconLine}>
              + Add line
            </button>
          </div>

          <div className="resource-form-actions">
            <button className="btn btn-primary" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Creating…' : 'Create reconciliation'}
            </button>
            <button className="btn" type="button" onClick={() => setView('list')} disabled={isSubmitting}>
              Cancel
            </button>
          </div>
        </form>
      )}

      {listError && <div className="panel-error">{listError}</div>}

      {!listError && view === 'list' && (
        <div className="resource-table-wrap">
          <table className="resource-table">
            <thead>
              <tr>
                <th>Account</th>
                <th>Period start</th>
                <th>Period end</th>
                <th>Opening balance</th>
                <th>Statement ending balance</th>
                <th>Difference</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {reconciliations.map((r) => (
                <tr key={r.id}>
                  <td>
                    {r.accountCode} — {r.accountName}
                  </td>
                  <td>{r.periodStart}</td>
                  <td>{r.periodEnd}</td>
                  <td>{formatMoney(r.openingBalance, r.currencyCode)}</td>
                  <td>{formatMoney(r.statementEndingBalance, r.currencyCode)}</td>
                  <td>{formatMoney(r.difference, r.currencyCode)}</td>
                  <td>
                    <StatusBadge status={r.status} />
                  </td>
                  <td>
                    <ActionsMenu items={[{ label: 'Open', onClick: () => openDetail(r) }]} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!isLoading && reconciliations.length === 0 && (
            <div className="panel-empty">No bank reconciliations yet.</div>
          )}
          {isLoading && <div className="panel-empty">Loading…</div>}
        </div>
      )}
    </div>
  )
}
