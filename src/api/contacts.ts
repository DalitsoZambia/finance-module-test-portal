export type ContactAddress = {
  line1: string
  line2: string | null
  city: string
  state: string | null
  postalCode: string | null
}

export type ContactBankDetails = {
  bankName: string | null
  branchName: string | null
  sortCode: string | null
  accountNumber: string | null
  currency: string | null
}

export type Contact = {
  id: number
  companyId: number
  companyName: string
  partyId: number
  code: string
  name: string
  isActive: boolean
  email: string | null
  contactNumber: string | null
  address: ContactAddress
  bankDetails: ContactBankDetails | null
  taxId: string | null
  notes: string | null
}

export type CreateContactRequest = {
  code: string
  name: string
  email?: string | null
  contactNumber?: string | null
  address: ContactAddress
  bankDetails?: ContactBankDetails | null
  taxId?: string | null
  notes?: string | null
}

export type UpdateContactRequest = {
  name: string
  isActive: boolean
  email?: string | null
  contactNumber?: string | null
  address: ContactAddress
  bankDetails?: ContactBankDetails | null
  taxId?: string | null
  notes?: string | null
}
