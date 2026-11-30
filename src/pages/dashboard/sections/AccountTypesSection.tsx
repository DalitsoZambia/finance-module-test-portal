import {
  activateAccountType,
  createAccountType,
  deactivateAccountType,
  getAccountType,
  listAccountTypes,
  updateAccountType,
  type AccountType,
} from '../../../api/accountTypes'
import { listAccountBehaviors } from '../../../api/accountBehaviors'
import { PARTNER_API_KEY } from '../../../api/partnerKey'
import { ActiveBadge } from '../../../components/Badge'
import { ResourcePanel } from '../../../components/ResourcePanel'
import type { ResourceConfig } from '../../../components/resource-types'

export function AccountTypesSection({ companyId, token }: { companyId: number; token: string }) {
  const config: ResourceConfig<AccountType> = {
    title: 'Account Types',
    description: 'Types assigned to accounts, each backed by an account behavior.',
    columns: [
      { key: 'name', label: 'Name' },
      { key: 'description', label: 'Description' },
      { key: 'isActive', label: 'Status', render: (row) => <ActiveBadge active={row.isActive} /> },
    ],
    list: () => listAccountTypes(companyId, token),
    getOne: (row) => getAccountType(companyId, row.id, token),
    create: {
      fields: [
        { name: 'accountBehaviorId', label: 'Account behavior', type: 'select', required: true, lookup: 'accountBehaviors' },
        { name: 'name', label: 'Name', type: 'text', required: true },
        { name: 'description', label: 'Description', type: 'textarea', nullable: true },
      ],
      submit: (payload) => createAccountType(companyId, payload as never, token),
    },
    edit: {
      fields: [
        { name: 'name', label: 'Name', type: 'text', required: true },
        { name: 'description', label: 'Description', type: 'textarea', nullable: true },
      ],
      initialValues: (row) => ({ name: row.name, description: row.description ?? '' }),
      submit: (row, payload) => updateAccountType(companyId, row.id, payload as never, token),
    },
    rowActions: [
      { label: 'Activate', run: (row) => activateAccountType(companyId, row.id, token) },
      { label: 'Deactivate', run: (row) => deactivateAccountType(companyId, row.id, token), variant: 'danger' },
    ],
    lookups: {
      accountBehaviors: async () => {
        const behaviors = await listAccountBehaviors(PARTNER_API_KEY)
        return behaviors.map((b) => ({ value: b.id, label: `${b.code} — ${b.name}` }))
      },
    },
  }

  return <ResourcePanel config={config} />
}
