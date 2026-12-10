const { chromium } = require('playwright-core')

async function main() {
  const suffix = Math.random().toString(36).slice(2, 8)
  const adminEmail = `admin-${suffix}@example.com`
  const adminPassword = 'TestPass123!'

  const browser = await chromium.launch({ args: ['--no-sandbox'] })
  const page = await browser.newPage()
  const consoleErrors = []
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text())
  })
  page.on('pageerror', (err) => consoleErrors.push(String(err)))

  await page.goto('http://localhost:5173/signup')
  await page.waitForSelector('text=Company sign up')
  await page.fill('#signup-email', `bdform-${suffix}@example.com`)
  await page.fill('#signup-legal-name', `BdForm Co ${suffix}`)
  await page.fill('#signup-display-name', `BdForm ${suffix}`)
  await page.fill('#signup-country-code', 'ZM')
  await page.fill('#signup-base-currency', 'ZMW')
  await page.fill('#signup-currencies', 'ZMW')
  await page.fill('#signup-address-line1', '1 Test Ave')
  await page.fill('#signup-city', 'Lusaka')
  await page.click('text=Admin account (optional)')
  await page.fill('#signup-admin-email', adminEmail)
  await page.fill('#signup-admin-password', adminPassword)
  await page.click('button:has-text("Sign up")')
  await page.waitForSelector('text=Company created', { timeout: 15000 })

  await page.click('text=Go to login')
  await page.waitForSelector('text=Company login')
  await page.fill('#login-email', adminEmail)
  await page.fill('#login-password', adminPassword)
  await page.click('button:has-text("Log in")')
  await page.waitForSelector('.shell-topbar', { timeout: 15000 })
  await page.waitForTimeout(1000)

  // ---- Nav structure check ----
  const groupLabels = await page.locator('.shell-nav-group-label').allTextContents()
  console.log('NAV_GROUPS:', JSON.stringify(groupLabels))
  const navItems = await page.locator('.shell-nav-item').allTextContents()
  console.log('NAV_ITEMS:', JSON.stringify(navItems))

  // ---- Customers: graceful 500 handling ----
  await page.click('.shell-nav-item:has-text("Customers")')
  await page.waitForTimeout(1200)
  const custError = await page.locator('.panel-error').count()
  const crashed = await page.locator('text=Something went wrong').count()
  console.log('CUSTOMERS_ERROR_SHOWN_GRACEFULLY:', custError, 'CRASHED (should be 0):', crashed)
  await page.screenshot({ path: '/tmp/bd-customers-error.png' })

  // ---- Customers: form structure check (new bank fields) ----
  await page.click('button:has-text("New Customer")')
  await page.waitForTimeout(600)
  const bankNameField = await page.locator('#contact-bank-name').count()
  const branchNameField = await page.locator('#contact-branch-name').count()
  const sortCodeField = await page.locator('#contact-sort-code').count()
  const accountNumberField = await page.locator('#contact-account-number').count()
  const currencyField = await page.locator('#contact-bank-currency').count()
  const oldBankAccountNameField = await page.locator('#contact-bank-account-name').count()
  console.log(
    'BANK_NAME:', bankNameField,
    'BRANCH_NAME:', branchNameField,
    'SORT_CODE:', sortCodeField,
    'ACCOUNT_NUMBER:', accountNumberField,
    'CURRENCY:', currencyField,
    'OLD_BANK_ACCOUNT_NAME_FIELD (should be 0):', oldBankAccountNameField,
  )
  // Expand the banking details section to see it clearly
  await page.click('text=Banking details (optional)')
  await page.waitForTimeout(300)
  await page.screenshot({ path: '/tmp/bd-customer-form.png', fullPage: true })

  console.log('CONSOLE_ERRORS:', JSON.stringify(consoleErrors))
  await browser.close()
}

main().catch((err) => {
  console.error('DRIVER_FAILED', err)
  process.exit(1)
})
