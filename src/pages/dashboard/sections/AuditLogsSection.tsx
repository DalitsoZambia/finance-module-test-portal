import { listAuditLogs, type AuditLog } from '../../../api/auditLogs'
import { ActiveBadge } from '../../../components/Badge'
import { ResourcePanel } from '../../../components/ResourcePanel'
import type { ResourceConfig } from '../../../components/resource-types'

export function AuditLogsSection({ companyId, token }: { companyId: number; token: string }) {
  const config: ResourceConfig<AuditLog> = {
    title: 'Audit Logs',
    description: 'A record of actions taken against this company via the API.',
    columns: [
      { key: 'timestamp', label: 'Timestamp', render: (row) => new Date(row.timestamp).toLocaleString() },
      { key: 'action', label: 'Action' },
      { key: 'description', label: 'Description', render: (row) => row.description ?? '—' },
      { key: 'success', label: 'Success', render: (row) => <ActiveBadge active={row.success} /> },
      { key: 'statusCode', label: 'Status code' },
      { key: 'actorId', label: 'Actor ID', render: (row) => row.actorId ?? '—' },
      { key: 'ipAddress', label: 'IP address', render: (row) => row.ipAddress ?? '—' },
    ],
    list: () => listAuditLogs(companyId, token),
    getOne: (row) => Promise.resolve(row),
  }

  return <ResourcePanel config={config} />
}
