import {
  activateAccountGroup,
  createAccountGroup,
  deactivateAccountGroup,
  getAccountGroup,
  listAccountGroups,
  updateAccountGroup,
  type AccountGroup,
} from '../../../api/accountGroups'
import { listPrimaryCategories } from '../../../api/primaryCategories'
import { ActiveBadge } from '../../../components/Badge'
import { ResourcePanel } from '../../../components/ResourcePanel'
import type { ResourceConfig } from '../../../components/resource-types'

export function AccountGroupsSection({ companyId, token }: { companyId: number; token: string }) {
  const config: ResourceConfig<AccountGroup> = {
    title: 'Account Groups',
    description: 'Groups accounts under a primary category, with a numbering range.',
    columns: [
      { key: 'code', label: 'Code' },
      { key: 'name', label: 'Name' },
      { key: 'primaryCategoryName', label: 'Primary category' },
      { key: 'displayOrder', label: 'Order' },
      {
        key: 'numberRange',
        label: 'Number range',
        render: (row) => `${row.numberRangeStart}–${row.numberRangeEnd}`,
      },
      { key: 'isActive', label: 'Status', render: (row) => <ActiveBadge active={row.isActive} /> },
    ],
    list: () => listAccountGroups(companyId, token),
    getOne: (row) => getAccountGroup(companyId, row.id, token),
    create: {
      fields: [
        { name: 'primaryCategoryId', label: 'Primary category', type: 'select', required: true, lookup: 'primaryCategories' },
        { name: 'parentGroupId', label: 'Parent group', type: 'select', nullable: true, lookup: 'accountGroups' },
        { name: 'name', label: 'Name', type: 'text', required: true },
        { name: 'code', label: 'Code', type: 'text', nullable: true },
        { name: 'displayOrder', label: 'Display order', type: 'number', required: true },
        { name: 'numberRangeStart', label: 'Number range start', type: 'number', required: true },
        { name: 'numberRangeEnd', label: 'Number range end', type: 'number', required: true },
      ],
      submit: (payload) => createAccountGroup(companyId, payload as never, token),
    },
    edit: {
      fields: [
        { name: 'name', label: 'Name', type: 'text', required: true },
        { name: 'code', label: 'Code', type: 'text', nullable: true },
        { name: 'displayOrder', label: 'Display order', type: 'number', required: true },
        { name: 'numberRangeStart', label: 'Number range start', type: 'number', required: true },
        { name: 'numberRangeEnd', label: 'Number range end', type: 'number', required: true },
      ],
      initialValues: (row) => ({
        name: row.name,
        code: row.code ?? '',
        displayOrder: String(row.displayOrder),
        numberRangeStart: String(row.numberRangeStart),
        numberRangeEnd: String(row.numberRangeEnd),
      }),
      submit: (row, payload) => updateAccountGroup(companyId, row.id, payload as never, token),
    },
    rowActions: [
      { label: 'Activate', run: (row) => activateAccountGroup(companyId, row.id, token) },
      { label: 'Deactivate', run: (row) => deactivateAccountGroup(companyId, row.id, token), variant: 'danger' },
    ],
    lookups: {
      primaryCategories: async () => {
        const categories = await listPrimaryCategories(companyId, token)
        return categories.map((c) => ({ value: c.id, label: c.name }))
      },
      accountGroups: async () => {
        const groups = await listAccountGroups(companyId, token)
        return groups.map((g) => ({ value: g.id, label: g.name }))
      },
    },
  }

  return <ResourcePanel config={config} />
}
