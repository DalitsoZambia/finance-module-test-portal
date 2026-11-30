import { getJournal, listJournals, type Journal } from '../../../api/journals'
import { ResourcePanel } from '../../../components/ResourcePanel'
import type { ResourceConfig } from '../../../components/resource-types'

export function JournalsSection({ companyId, token }: { companyId: number; token: string }) {
  const config: ResourceConfig<Journal> = {
    title: 'Journals',
    description: 'The journals available for posting entries in this company.',
    columns: [
      { key: 'code', label: 'Code' },
      { key: 'name', label: 'Name' },
      { key: 'kind', label: 'Kind' },
      { key: 'numberPrefix', label: 'Number prefix' },
    ],
    list: () => listJournals(companyId, token),
    getOne: (row) => getJournal(companyId, row.id, token),
  }

  return <ResourcePanel config={config} />
}
