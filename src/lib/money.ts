export function formatMoney(amount: number, currencyCode?: string | null): string {
  if (currencyCode) {
    try {
      return new Intl.NumberFormat('en-US', { style: 'currency', currency: currencyCode }).format(amount)
    } catch {
      // Not a valid ISO 4217 code — fall through to plain comma formatting.
    }
  }
  return new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount)
}
