import { getAccountClass, listAccountClasses, type AccountClass } from '../../../api/accountClasses'
import { PARTNER_API_KEY } from '../../../api/partnerKey'
import { ResourcePanel } from '../../../components/ResourcePanel'
import type { ResourceConfig } from '../../../components/resource-types'

export function AccountClassesSection() {
  const config: ResourceConfig<AccountClass> = {
    title: 'Account Classes',
    description: 'Global reference data (read-only) used to configure primary categories.',
    columns: [
      { key: 'code', label: 'Code' },
      { key: 'normalBalance', label: 'Normal balance' },
      { key: 'statement', label: 'Statement' },
      { key: 'isClosedAtYearEnd', label: 'Closed at year end', render: (row) => (row.isClosedAtYearEnd ? 'Yes' : 'No') },
      { key: 'numberRange', label: 'Number range', render: (row) => `${row.numberRangeStart}–${row.numberRangeEnd}` },
      { key: 'sortOrder', label: 'Sort order' },
    ],
    list: () => listAccountClasses(PARTNER_API_KEY),
    getOne: (row) => getAccountClass(row.id, PARTNER_API_KEY),
  }

  return <ResourcePanel config={config} />
}
