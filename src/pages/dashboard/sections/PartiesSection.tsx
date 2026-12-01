import { createParty, getParty, listParties, updateParty, type Party } from '../../../api/parties'
import { ActiveBadge } from '../../../components/Badge'
import { ResourcePanel } from '../../../components/ResourcePanel'
import type { ResourceConfig } from '../../../components/resource-types'

export function PartiesSection({ companyId, token }: { companyId: number; token: string }) {
  const config: ResourceConfig<Party> = {
    title: 'Parties',
    description: 'Customers, suppliers, and other parties referenced on journal entry lines.',
    columns: [
      { key: 'code', label: 'Code' },
      { key: 'name', label: 'Name' },
      { key: 'partyType', label: 'Party type' },
      { key: 'isActive', label: 'Status', render: (row) => <ActiveBadge active={row.isActive} /> },
    ],
    list: () => listParties(companyId, token),
    getOne: (row) => getParty(companyId, row.id, token),
    create: {
      fields: [
        { name: 'code', label: 'Code', type: 'text', required: true },
        { name: 'name', label: 'Name', type: 'text', required: true },
        { name: 'partyType', label: 'Party type', type: 'number', required: true },
      ],
      submit: (payload) => createParty(companyId, payload as never, token),
    },
    edit: {
      fields: [
        { name: 'name', label: 'Name', type: 'text', required: true },
        { name: 'isActive', label: 'Active', type: 'tri-bool', required: true },
      ],
      initialValues: (row) => ({ name: row.name, isActive: String(row.isActive) }),
      submit: (row, payload) => updateParty(companyId, row.id, payload as never, token),
    },
  }

  return <ResourcePanel config={config} />
}
