import { listAccounts } from '../../../api/accounts'
import { createTaxCode, getTaxCode, listTaxCodes, updateTaxCode, type TaxCode } from '../../../api/taxCodes'
import { ActiveBadge } from '../../../components/Badge'
import { ResourcePanel } from '../../../components/ResourcePanel'
import type { ResourceConfig } from '../../../components/resource-types'

export function TaxCodesSection({ companyId, token }: { companyId: number; token: string }) {
  const config: ResourceConfig<TaxCode> = {
    title: 'Tax Codes',
    description: 'Tax codes applied to journal entry lines, each posting to an account.',
    columns: [
      { key: 'code', label: 'Code' },
      { key: 'name', label: 'Name' },
      { key: 'ratePercent', label: 'Rate %' },
      { key: 'accountName', label: 'Account' },
      { key: 'isActive', label: 'Status', render: (row) => <ActiveBadge active={row.isActive} /> },
    ],
    list: () => listTaxCodes(companyId, token),
    getOne: (row) => getTaxCode(companyId, row.id, token),
    create: {
      fields: [
        { name: 'code', label: 'Code', type: 'text', required: true, placeholder: 'VAT' },
        { name: 'name', label: 'Name', type: 'text', required: true },
        { name: 'ratePercent', label: 'Rate %', type: 'number', required: true, step: '0.01' },
        { name: 'accountId', label: 'Account', type: 'select', required: true, lookup: 'accounts' },
      ],
      submit: (payload) => createTaxCode(companyId, payload as never, token),
    },
    edit: {
      fields: [
        { name: 'name', label: 'Name', type: 'text', required: true },
        { name: 'ratePercent', label: 'Rate %', type: 'number', required: true, step: '0.01' },
        { name: 'isActive', label: 'Active', type: 'tri-bool', required: true },
      ],
      initialValues: (row) => ({
        name: row.name,
        ratePercent: String(row.ratePercent),
        isActive: String(row.isActive),
      }),
      submit: (row, payload) => updateTaxCode(companyId, row.id, payload as never, token),
    },
    lookups: {
      accounts: async () => {
        const accounts = await listAccounts(companyId, token)
        return accounts.map((a) => ({ value: a.id, label: `${a.code} — ${a.name}` }))
      },
    },
  }

  return <ResourcePanel config={config} />
}
