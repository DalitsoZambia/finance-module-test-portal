import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { createCompany } from '../api/companies'
import { ApiError } from '../api/client'
import { Brand } from '../components/Brand'
import { PasswordInput } from '../components/PasswordInput'
import './auth.css'

export function Signup() {
  const [email, setEmail] = useState('')
  const [legalName, setLegalName] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [countryCode, setCountryCode] = useState('')
  const [baseCurrency, setBaseCurrency] = useState('')
  const [fiscalYearStartMonth, setFiscalYearStartMonth] = useState('1')
  const [taxId, setTaxId] = useState('')
  const [supportedCurrencies, setSupportedCurrencies] = useState('')

  const [addressLine1, setAddressLine1] = useState('')
  const [addressLine2, setAddressLine2] = useState('')
  const [city, setCity] = useState('')
  const [state, setState] = useState('')
  const [postalCode, setPostalCode] = useState('')

  const [taxCodeCode, setTaxCodeCode] = useState('')
  const [taxCodeName, setTaxCodeName] = useState('')
  const [taxCodeRate, setTaxCodeRate] = useState('')

  const [adminEmail, setAdminEmail] = useState('')
  const [adminPassword, setAdminPassword] = useState('')

  const [error, setError] = useState<string | null>(null)
  const [createdCompanyId, setCreatedCompanyId] = useState<number | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setIsSubmitting(true)

    const currencies = supportedCurrencies
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean)

    const taxCodes =
      taxCodeCode.trim() && taxCodeName.trim()
        ? [{ code: taxCodeCode.trim(), name: taxCodeName.trim(), ratePercent: Number(taxCodeRate) || 0 }]
        : []

    try {
      const company = await createCompany({
        email,
        legalName,
        displayName,
        countryCode,
        baseCurrency,
        fiscalYearStartMonth: Number(fiscalYearStartMonth),
        taxId: taxId.trim() || null,
        adminEmail: adminEmail.trim() || null,
        adminPassword: adminPassword.trim() || null,
        address: {
          line1: addressLine1,
          line2: addressLine2.trim() || null,
          city,
          state: state.trim() || null,
          postalCode: postalCode.trim() || null,
        },
        supportedCurrencies: currencies,
        taxCodes,
      })
      setCreatedCompanyId(company.id)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to sign up. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (createdCompanyId !== null) {
    return (
      <section className="auth-page">
        <Brand />
        <div className="auth-card">
          <h1>Company created</h1>
          <p className="auth-subtitle">
            Your company account was created. Log in to continue
            {adminEmail ? ` using ${adminEmail}` : ''}.
          </p>
          <p className="auth-subtitle">
            Company ID: <strong>{createdCompanyId}</strong> — you'll need this to use the dashboard.
          </p>
          <Link to="/login" className="auth-submit auth-submit-link">
            Go to login
          </Link>
        </div>
      </section>
    )
  }

  return (
    <section className="auth-page">
      <Brand />
      <div className="auth-card auth-card-wide">
        <h1>Company sign up</h1>
        <p className="auth-subtitle">Create a company account to get started.</p>

        {error && <div className="auth-error">{error}</div>}

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-field">
            <label htmlFor="signup-email">Company email</label>
            <input
              id="signup-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="form-row">
            <div className="form-field">
              <label htmlFor="signup-legal-name">Legal name</label>
              <input
                id="signup-legal-name"
                type="text"
                required
                value={legalName}
                onChange={(e) => setLegalName(e.target.value)}
              />
            </div>
            <div className="form-field">
              <label htmlFor="signup-display-name">Display name</label>
              <input
                id="signup-display-name"
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
              />
            </div>
          </div>

          <div className="form-row-3">
            <div className="form-field">
              <label htmlFor="signup-country-code">Country code</label>
              <input
                id="signup-country-code"
                type="text"
                required
                placeholder="ZM"
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
              />
            </div>
            <div className="form-field">
              <label htmlFor="signup-base-currency">Base currency</label>
              <input
                id="signup-base-currency"
                type="text"
                required
                placeholder="ZMW"
                value={baseCurrency}
                onChange={(e) => setBaseCurrency(e.target.value)}
              />
            </div>
            <div className="form-field">
              <label htmlFor="signup-fiscal-month">Fiscal month</label>
              <input
                id="signup-fiscal-month"
                type="number"
                min={1}
                max={12}
                required
                value={fiscalYearStartMonth}
                onChange={(e) => setFiscalYearStartMonth(e.target.value)}
              />
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="signup-currencies">Supported currencies</label>
            <input
              id="signup-currencies"
              type="text"
              required
              placeholder="ZMW, USD"
              value={supportedCurrencies}
              onChange={(e) => setSupportedCurrencies(e.target.value)}
            />
            <span className="hint">Comma-separated list</span>
          </div>

          <div className="form-field">
            <label htmlFor="signup-tax-id">Tax ID (optional)</label>
            <input id="signup-tax-id" type="text" value={taxId} onChange={(e) => setTaxId(e.target.value)} />
          </div>

          <div className="form-section">
            <p className="form-section-title">Address</p>

            <div className="form-field">
              <label htmlFor="signup-address-line1">Address line 1</label>
              <input
                id="signup-address-line1"
                type="text"
                required
                value={addressLine1}
                onChange={(e) => setAddressLine1(e.target.value)}
              />
            </div>

            <div className="form-field">
              <label htmlFor="signup-address-line2">Address line 2 (optional)</label>
              <input
                id="signup-address-line2"
                type="text"
                value={addressLine2}
                onChange={(e) => setAddressLine2(e.target.value)}
              />
            </div>

            <div className="form-row-3">
              <div className="form-field">
                <label htmlFor="signup-city">City</label>
                <input
                  id="signup-city"
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                />
              </div>
              <div className="form-field">
                <label htmlFor="signup-state">State (optional)</label>
                <input id="signup-state" type="text" value={state} onChange={(e) => setState(e.target.value)} />
              </div>
              <div className="form-field">
                <label htmlFor="signup-postal-code">Postal code (optional)</label>
                <input
                  id="signup-postal-code"
                  type="text"
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                />
              </div>
            </div>
          </div>

          <details className="form-section">
            <summary>
              <p className="form-section-title">Tax code (optional)</p>
            </summary>

            <div className="form-row-3">
              <div className="form-field">
                <label htmlFor="signup-tax-code-code">Code</label>
                <input
                  id="signup-tax-code-code"
                  type="text"
                  placeholder="VAT"
                  value={taxCodeCode}
                  onChange={(e) => setTaxCodeCode(e.target.value)}
                />
              </div>
              <div className="form-field">
                <label htmlFor="signup-tax-code-name">Name</label>
                <input
                  id="signup-tax-code-name"
                  type="text"
                  placeholder="Value Added Tax"
                  value={taxCodeName}
                  onChange={(e) => setTaxCodeName(e.target.value)}
                />
              </div>
              <div className="form-field">
                <label htmlFor="signup-tax-code-rate">Rate %</label>
                <input
                  id="signup-tax-code-rate"
                  type="number"
                  step="0.01"
                  value={taxCodeRate}
                  onChange={(e) => setTaxCodeRate(e.target.value)}
                />
              </div>
            </div>
          </details>

          <details className="form-section">
            <summary>
              <p className="form-section-title">Admin account (optional)</p>
            </summary>

            <div className="form-row">
              <div className="form-field">
                <label htmlFor="signup-admin-email">Admin email</label>
                <input
                  id="signup-admin-email"
                  type="email"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                />
              </div>
              <div className="form-field">
                <label htmlFor="signup-admin-password">Admin password</label>
                <PasswordInput
                  id="signup-admin-password"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                />
              </div>
            </div>
          </details>

          <button className="auth-submit" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Signing up…' : 'Sign up'}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </div>
    </section>
  )
}
