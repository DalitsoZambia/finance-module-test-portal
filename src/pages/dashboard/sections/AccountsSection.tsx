import {
  activateAccount,
  createAccount,
  deactivateAccount,
  getAccount,
  listAccounts,
  suggestAccountCode,
  updateAccount,
  type Account,
} from '../../../api/accounts'
import { listAccountBehaviors } from '../../../api/accountBehaviors'
import { listAccountGroups } from '../../../api/accountGroups'
import { listPrimaryCategories } from '../../../api/primaryCategories'
import { ActiveBadge } from '../../../components/Badge'
import { ResourcePanel } from '../../../components/ResourcePanel'
import type { ResourceConfig } from '../../../components/resource-types'

export function AccountsSection({ companyId, token }: { companyId: number; token: string }) {
  async function suggestCode(values: Record<string, string>): Promise<unknown> {
    const groupId = Number(values.accountGroupId)
    if (!groupId) return ''
    const [groups, categories] = await Promise.all([
      listAccountGroups(companyId, token),
      listPrimaryCategories(companyId, token),
    ])
    const group = groups.find((g) => g.id === groupId)
    const category = group && categories.find((c) => c.id === group.primaryCategoryId)
    if (!category) return ''
    return suggestAccountCode(companyId, category.accountClassId, token)
  }

  const config: ResourceConfig<Account> = {
    title: 'Accounts',
    description: 'The chart of accounts for this company.',
    columns: [
      { key: 'code', label: 'Code' },
      { key: 'name', label: 'Name' },
      { key: 'accountGroupName', label: 'Group' },
      { key: 'accountBehaviorName', label: 'Behavior' },
      { key: 'parentAccountName', label: 'Parent' },
      { key: 'currencyCode', label: 'Currency' },
      {
        key: 'allowManualEntries',
        label: 'Manual entries',
        render: (row) => (row.allowManualEntries ? 'Yes' : 'No'),
      },
      { key: 'isActive', label: 'Status', render: (row) => <ActiveBadge active={row.isActive} /> },
    ],
    list: () => listAccounts(companyId, token),
    getOne: (row) => getAccount(companyId, row.id, token),
    create: {
      fields: [
        { name: 'accountGroupId', label: 'Account group', type: 'select', required: true, lookup: 'accountGroups' },
        {
          name: 'accountBehaviorId',
          label: 'Account behavior',
          type: 'select',
          required: true,
          lookup: 'accountBehaviors',
        },
        {
          name: 'code',
          label: 'Code',
          type: 'text',
          required: true,
          hint: 'Pick an account group first, then suggest. The suggestion is class-wide — adjust it to fit the group\'s number range shown in Account Groups.',
          suggest: { label: 'Suggest', load: suggestCode },
        },
        { name: 'name', label: 'Name', type: 'text', required: true },
        {
          name: 'parentAccountId',
          label: 'Parent account',
          type: 'select',
          nullable: true,
          lookup: 'accounts',
        },
        { name: 'isContra', label: 'Is contra', type: 'tri-bool' },
        { name: 'currencyCode', label: 'Currency code', type: 'text', nullable: true, placeholder: 'ZMW' },
        { name: 'allowManualEntries', label: 'Allow manual', type: 'tri-bool' },
      ],
      submit: (payload) =>
        createAccount(
          companyId,
          payload as never,
          token,
        ),
    },
    edit: {
      fields: [{ name: 'name', label: 'Name', type: 'text', required: true }],
      initialValues: (row) => ({ name: row.name }),
      submit: (row, payload) => updateAccount(companyId, row.id, payload as never, token),
    },
    rowActions: [
      { label: 'Activate', run: (row) => activateAccount(companyId, row.id, token) },
      { label: 'Deactivate', run: (row) => deactivateAccount(companyId, row.id, token), variant: 'danger' },
    ],
    lookups: {
      accountGroups: async () => {
        const groups = await listAccountGroups(companyId, token)
        return groups.map((g) => ({ value: g.id, label: g.code ? `${g.code} — ${g.name}` : g.name }))
      },
      accountBehaviors: async () => {
        const behaviors = await listAccountBehaviors(token)
        return behaviors.map((b) => ({ value: b.id, label: `${b.code} — ${b.name}` }))
      },
      accounts: async () => {
        const accounts = await listAccounts(companyId, token)
        return accounts.map((a) => ({ value: a.id, label: `${a.code} — ${a.name}` }))
      },
    },
  }

  return <ResourcePanel config={config} />
}
