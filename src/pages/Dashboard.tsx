import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Brand } from '../components/Brand'
import { useAuth } from '../context/useAuth'
import { AccountsSection } from './dashboard/sections/AccountsSection'
import { AccountTypesSection } from './dashboard/sections/AccountTypesSection'
import { AccountGroupsSection } from './dashboard/sections/AccountGroupsSection'
import { AccountClassesSection } from './dashboard/sections/AccountClassesSection'
import { AccountBehaviorsSection } from './dashboard/sections/AccountBehaviorsSection'
import { PrimaryCategoriesSection } from './dashboard/sections/PrimaryCategoriesSection'
import { JournalsSection } from './dashboard/sections/JournalsSection'
import { JournalEntriesSection } from './dashboard/sections/JournalEntriesSection'
import { TaxCodesSection } from './dashboard/sections/TaxCodesSection'
import { PartiesSection } from './dashboard/sections/PartiesSection'
import { ReportsSection } from './dashboard/sections/ReportsSection'
import { AuditLogsSection } from './dashboard/sections/AuditLogsSection'
import './dashboard/dashboard.css'

const NAV_GROUPS = [
  {
    label: 'Chart of Accounts',
    items: [
      { id: 'accounts', label: 'Accounts' },
      { id: 'account-types', label: 'Account Types' },
      { id: 'account-groups', label: 'Account Groups' },
      { id: 'primary-categories', label: 'Primary Categories' },
      { id: 'account-classes', label: 'Account Classes' },
      { id: 'account-behaviors', label: 'Account Behaviors' },
    ],
  },
  {
    label: 'General Ledger',
    items: [
      { id: 'journals', label: 'Journals' },
      { id: 'journal-entries', label: 'Journal Entries' },
      { id: 'tax-codes', label: 'Tax Codes' },
      { id: 'parties', label: 'Parties' },
    ],
  },
  {
    label: 'Reports',
    items: [{ id: 'reports', label: 'Reports' }],
  },
  {
    label: 'Audit',
    items: [{ id: 'audit-logs', label: 'Audit Logs' }],
  },
] as const

type SectionId = (typeof NAV_GROUPS)[number]['items'][number]['id']

export function Dashboard() {
  const navigate = useNavigate()
  const { email, token, companyId, clearAuth } = useAuth()
  const [activeSection, setActiveSection] = useState<SectionId>('accounts')

  function handleLogout() {
    clearAuth()
    navigate('/login')
  }

  if (!token) return null

  return (
    <div className="shell">
      <aside className="shell-sidebar">
        <Brand />
        {NAV_GROUPS.map((group) => (
          <div className="shell-nav-group" key={group.label}>
            <div className="shell-nav-group-label">{group.label}</div>
            {group.items.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`shell-nav-item${activeSection === item.id ? ' active' : ''}`}
                onClick={() => setActiveSection(item.id)}
              >
                {item.label}
              </button>
            ))}
          </div>
        ))}
      </aside>

      <div className="shell-main">
        <div className="shell-topbar">
          <div className="shell-company-field">
            {companyId && <span className="badge badge-active">Company #{companyId}</span>}
          </div>
          <div className="shell-user">
            <span>{email}</span>
            <button className="btn btn-sm" type="button" onClick={handleLogout}>
              Log out
            </button>
          </div>
        </div>

        <div className="shell-content">
          {!companyId ? (
            <div className="shell-gate">
              <h2>Couldn't determine your company</h2>
              <p>Your session token doesn't contain a company ID. Please log out and log in again.</p>
              <button className="btn btn-primary" type="button" onClick={handleLogout}>
                Log out
              </button>
            </div>
          ) : (
            <ActiveSection section={activeSection} companyId={companyId} token={token} />
          )}
        </div>
      </div>
    </div>
  )
}

function ActiveSection({
  section,
  companyId,
  token,
}: {
  section: SectionId
  companyId: number
  token: string
}) {
  switch (section) {
    case 'accounts':
      return <AccountsSection companyId={companyId} token={token} />
    case 'account-types':
      return <AccountTypesSection companyId={companyId} token={token} />
    case 'account-groups':
      return <AccountGroupsSection companyId={companyId} token={token} />
    case 'primary-categories':
      return <PrimaryCategoriesSection companyId={companyId} token={token} />
    case 'account-classes':
      return <AccountClassesSection token={token} />
    case 'account-behaviors':
      return <AccountBehaviorsSection token={token} />
    case 'journals':
      return <JournalsSection companyId={companyId} token={token} />
    case 'journal-entries':
      return <JournalEntriesSection companyId={companyId} token={token} />
    case 'tax-codes':
      return <TaxCodesSection companyId={companyId} token={token} />
    case 'parties':
      return <PartiesSection companyId={companyId} token={token} />
    case 'reports':
      return <ReportsSection companyId={companyId} token={token} />
    case 'audit-logs':
      return <AuditLogsSection companyId={companyId} token={token} />
    default:
      return null
  }
}
