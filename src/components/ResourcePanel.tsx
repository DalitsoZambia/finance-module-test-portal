import { useEffect, useState } from 'react'
import { ApiError } from '../api/client'
import { ActionsMenu, type ActionMenuItem } from './ActionsMenu'
import { DetailGroup } from './DetailView'
import { Drawer } from './Drawer'
import { ResourceForm } from './ResourceForm'
import { buildPayload } from './resource-types'
import type { ResourceConfig } from './resource-types'
import './resource-panel.css'

export function ResourcePanel<T extends { id: number }>({ config }: { config: ResourceConfig<T> }) {
  const [rows, setRows] = useState<T[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [listError, setListError] = useState<string | null>(null)
  const [mode, setMode] = useState<'none' | 'create' | 'edit'>('none')
  const [editingRow, setEditingRow] = useState<T | null>(null)
  const [viewedDetail, setViewedDetail] = useState<unknown>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [busyRowId, setBusyRowId] = useState<number | null>(null)

  async function refresh() {
    setIsLoading(true)
    setListError(null)
    try {
      const data = await config.list()
      setRows(data)
    } catch (err) {
      setListError(err instanceof ApiError ? err.message : 'Failed to load data.')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    config
      .list()
      .then((data) => {
        setRows(data)
        setIsLoading(false)
      })
      .catch((err) => {
        setListError(err instanceof ApiError ? err.message : 'Failed to load data.')
        setIsLoading(false)
      })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function handleCreateSubmit(values: Record<string, string>) {
    if (!config.create) return
    const payload = buildPayload(config.create.fields, values)
    await config.create.submit(payload as never)
    setMode('none')
    await refresh()
  }

  async function handleEditSubmit(values: Record<string, string>) {
    if (!config.edit || !editingRow) return
    const payload = buildPayload(config.edit.fields, values)
    await config.edit.submit(editingRow, payload as never)
    setMode('none')
    setEditingRow(null)
    await refresh()
  }

  async function runRowAction(row: T, action: NonNullable<ResourceConfig<T>['rowActions']>[number]) {
    if (action.confirm && !window.confirm(action.confirm)) return
    setActionError(null)
    setBusyRowId(row.id)
    try {
      await action.run(row)
      await refresh()
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Action failed.')
    } finally {
      setBusyRowId(null)
    }
  }

  async function handleView(row: T) {
    if (!config.getOne) return
    setActionError(null)
    setBusyRowId(row.id)
    try {
      const data = await config.getOne(row)
      setViewedDetail(data)
    } catch (err) {
      setActionError(err instanceof ApiError ? err.message : 'Failed to load details.')
    } finally {
      setBusyRowId(null)
    }
  }

  function buildRowMenuItems(row: T): ActionMenuItem[] {
    const items: ActionMenuItem[] = []
    if (config.getOne) {
      items.push({ label: 'View', disabled: busyRowId === row.id, onClick: () => handleView(row) })
    }
    if (config.edit) {
      items.push({
        label: 'Edit',
        onClick: () => {
          setEditingRow(row)
          setMode('edit')
        },
      })
    }
    config.rowActions?.forEach((action) => {
      items.push({
        label: action.label,
        variant: action.variant,
        disabled: busyRowId === row.id,
        onClick: () => runRowAction(row, action),
      })
    })
    return items
  }

  return (
    <div className="resource-panel">
      <div className="resource-panel-header">
        <div>
          <h2>{config.title}</h2>
          {config.description && <p>{config.description}</p>}
        </div>
        <div className="resource-panel-toolbar">
          <button className="btn" type="button" onClick={refresh}>
            Refresh
          </button>
          {config.create && (
            <button
              className="btn btn-primary"
              type="button"
              onClick={() => {
                setEditingRow(null)
                setMode(mode === 'create' ? 'none' : 'create')
              }}
            >
              {mode === 'create' ? 'Close' : `New ${config.title.replace(/s$/, '')}`}
            </button>
          )}
        </div>
      </div>

      {actionError && <div className="panel-error">{actionError}</div>}

      {mode === 'create' && config.create && (
        <ResourceForm
          title={`New ${config.title.replace(/s$/, '')}`}
          fields={config.create.fields}
          lookups={config.lookups}
          submitLabel="Create"
          onSubmit={handleCreateSubmit}
          onCancel={() => setMode('none')}
        />
      )}

      {mode === 'edit' && config.edit && editingRow && (
        <ResourceForm
          title={`Edit ${config.title.replace(/s$/, '')} #${editingRow.id}`}
          fields={config.edit.fields}
          lookups={config.lookups}
          initialValues={config.edit.initialValues(editingRow)}
          submitLabel="Save"
          onSubmit={handleEditSubmit}
          onCancel={() => {
            setMode('none')
            setEditingRow(null)
          }}
        />
      )}

      {listError && <div className="panel-error">{listError}</div>}

      {!listError && (
        <div className="resource-table-wrap">
          <table className="resource-table">
            <thead>
              <tr>
                {config.columns.map((col) => (
                  <th key={col.key}>{col.label}</th>
                ))}
                {(config.edit || config.rowActions || config.getOne) && <th>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  {config.columns.map((col) => (
                    <td key={col.key}>
                      {col.render ? col.render(row) : String((row as Record<string, unknown>)[col.key] ?? '')}
                    </td>
                  ))}
                  {(config.edit || config.rowActions || config.getOne) && (
                    <td>
                      <ActionsMenu items={buildRowMenuItems(row)} />
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
          {!isLoading && rows.length === 0 && <div className="panel-empty">No records yet.</div>}
          {isLoading && <div className="panel-empty">Loading…</div>}
        </div>
      )}

      <Drawer
        open={viewedDetail !== null}
        onClose={() => setViewedDetail(null)}
        title={`${config.title.replace(/s$/, '')} details`}
      >
        {viewedDetail !== null && typeof viewedDetail === 'object' && (
          <DetailGroup data={viewedDetail as Record<string, unknown>} />
        )}
      </Drawer>
    </div>
  )
}
