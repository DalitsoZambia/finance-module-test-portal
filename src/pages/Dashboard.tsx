import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Brand } from '../components/Brand'
import { useAuth } from '../context/useAuth'
import { AccountsSection } from './dashboard/sections/AccountsSection'
import { AccountGroupsSection } from './dashboard/sections/AccountGroupsSection'
import { PrimaryCategoriesSection } from './dashboard/sections/PrimaryCategoriesSection'
import { JournalsSection } from './dashboard/sections/JournalsSection'
import { JournalEntriesSection } from './dashboard/sections/JournalEntriesSection'
import { BankReconciliationsSection } from './dashboard/sections/BankReconciliationsSection'
import { TaxCodesSection } from './dashboard/sections/TaxCodesSection'
import { PartiesSection } from './dashboard/sections/PartiesSection'
import { CustomersSection } from './dashboard/sections/CustomersSection'
import { SuppliersSection } from './dashboard/sections/SuppliersSection'
import { QuotationsSection } from './dashboard/sections/QuotationsSection'
import { ReportsSection } from './dashboard/sections/ReportsSection'
import { AuditLogsSection } from './dashboard/sections/AuditLogsSection'
import './dashboard/dashboard.css'

const NAV_GROUPS = [
  {
    label: 'Chart of Accounts',
    items: [
      { id: 'accounts', label: 'Accounts' },
      { id: 'account-groups', label: 'Account Groups' },
      { id: 'primary-categories', label: 'Primary Categories' },
    ],
  },
  {
    label: 'General Ledger',
    items: [
      { id: 'journals', label: 'Journals' },
      { id: 'journal-entries', label: 'Journal Entries' },
      { id: 'bank-reconciliations', label: 'Bank Reconciliations' },
      { id: 'tax-codes', label: 'Tax Codes' },
      { id: 'parties', label: 'Parties' },
    ],
  },
  {
    label: 'Sales',
    items: [
      { id: 'customers', label: 'Customers' },
      { id: 'quotations', label: 'Quotations' },
    ],
  },
  {
    label: 'Purchases',
    items: [{ id: 'suppliers', label: 'Suppliers' }],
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
    case 'account-groups':
      return <AccountGroupsSection companyId={companyId} token={token} />
    case 'primary-categories':
      return <PrimaryCategoriesSection companyId={companyId} token={token} />
    case 'journals':
      return <JournalsSection companyId={companyId} token={token} />
    case 'journal-entries':
      return <JournalEntriesSection companyId={companyId} token={token} />
    case 'bank-reconciliations':
      return <BankReconciliationsSection companyId={companyId} token={token} />
    case 'tax-codes':
      return <TaxCodesSection companyId={companyId} token={token} />
    case 'parties':
      return <PartiesSection companyId={companyId} token={token} />
    case 'customers':
      return <CustomersSection companyId={companyId} token={token} />
    case 'suppliers':
      return <SuppliersSection companyId={companyId} token={token} />
    case 'quotations':
      return <QuotationsSection companyId={companyId} token={token} />
    case 'reports':
      return <ReportsSection companyId={companyId} token={token} />
    case 'audit-logs':
      return <AuditLogsSection companyId={companyId} token={token} />
    default:
      return null
  }
}
