import { createCustomer, getCustomer, listCustomers, updateCustomer } from '../../../api/customers'
import { ContactSection } from './ContactSection'

export function CustomersSection({ companyId, token }: { companyId: number; token: string }) {
  return (
    <ContactSection
      title="Customers"
      description="Customers you invoice and collect payment from."
      companyId={companyId}
      token={token}
      list={listCustomers}
      get={getCustomer}
      create={createCustomer}
      update={updateCustomer}
    />
  )
}
