import { createSupplier, getSupplier, listSuppliers, updateSupplier } from '../../../api/suppliers'
import { ContactSection } from './ContactSection'

export function SuppliersSection({ companyId, token }: { companyId: number; token: string }) {
  return (
    <ContactSection
      title="Suppliers"
      description="Suppliers you purchase from and owe payment to."
      companyId={companyId}
      token={token}
      list={listSuppliers}
      get={getSupplier}
      create={createSupplier}
      update={updateSupplier}
    />
  )
}
