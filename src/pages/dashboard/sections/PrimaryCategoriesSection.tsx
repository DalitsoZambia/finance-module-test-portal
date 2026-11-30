import {
  activatePrimaryCategory,
  deactivatePrimaryCategory,
  getPrimaryCategory,
  listPrimaryCategories,
  type PrimaryCategory,
} from '../../../api/primaryCategories'
import { ActiveBadge } from '../../../components/Badge'
import { ResourcePanel } from '../../../components/ResourcePanel'
import type { ResourceConfig } from '../../../components/resource-types'

export function PrimaryCategoriesSection({ companyId, token }: { companyId: number; token: string }) {
  const config: ResourceConfig<PrimaryCategory> = {
    title: 'Primary Categories',
    description: 'System-seeded categories; can only be activated or deactivated per company.',
    columns: [
      { key: 'name', label: 'Name' },
      { key: 'accountClass', label: 'Account class', render: (row) => row.accountClass?.code ?? row.accountClassId },
      { key: 'displayOrder', label: 'Order' },
      {
        key: 'numberRange',
        label: 'Number range',
        render: (row) => `${row.numberRangeStart}–${row.numberRangeEnd}`,
      },
      { key: 'isActive', label: 'Status', render: (row) => <ActiveBadge active={row.isActive} /> },
    ],
    list: () => listPrimaryCategories(companyId, token),
    getOne: (row) => getPrimaryCategory(companyId, row.id, token),
    rowActions: [
      { label: 'Activate', run: (row) => activatePrimaryCategory(companyId, row.id, token) },
      { label: 'Deactivate', run: (row) => deactivatePrimaryCategory(companyId, row.id, token), variant: 'danger' },
    ],
  }

  return <ResourcePanel config={config} />
}
