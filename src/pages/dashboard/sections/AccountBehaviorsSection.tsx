import { getAccountBehavior, listAccountBehaviors, type AccountBehavior } from '../../../api/accountBehaviors'
import { PARTNER_API_KEY } from '../../../api/partnerKey'
import { ResourcePanel } from '../../../components/ResourcePanel'
import type { ResourceConfig } from '../../../components/resource-types'

export function AccountBehaviorsSection() {
  const config: ResourceConfig<AccountBehavior> = {
    title: 'Account Behaviors',
    description: 'Global reference data (read-only) used to configure account types.',
    columns: [
      { key: 'code', label: 'Code' },
      { key: 'name', label: 'Name' },
      { key: 'isContraDefault', label: 'Contra by default', render: (row) => (row.isContraDefault ? 'Yes' : 'No') },
      { key: 'allowsManualPosting', label: 'Allows manual posting', render: (row) => (row.allowsManualPosting ? 'Yes' : 'No') },
      { key: 'isSingleInstance', label: 'Single instance', render: (row) => (row.isSingleInstance ? 'Yes' : 'No') },
      { key: 'allowedClassCodes', label: 'Allowed classes', render: (row) => row.allowedClassCodes.join(', ') },
    ],
    list: () => listAccountBehaviors(PARTNER_API_KEY),
    getOne: (row) => getAccountBehavior(row.id, PARTNER_API_KEY),
  }

  return <ResourcePanel config={config} />
}
