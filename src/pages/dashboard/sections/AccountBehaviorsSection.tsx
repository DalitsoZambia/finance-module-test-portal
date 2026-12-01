import { getAccountBehavior, listAccountBehaviors, type AccountBehavior } from '../../../api/accountBehaviors'
import { ResourcePanel } from '../../../components/ResourcePanel'
import type { ResourceConfig } from '../../../components/resource-types'

export function AccountBehaviorsSection({ token }: { token: string }) {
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
    list: () => listAccountBehaviors(token),
    getOne: (row) => getAccountBehavior(row.id, token),
  }

  return <ResourcePanel config={config} />
}
