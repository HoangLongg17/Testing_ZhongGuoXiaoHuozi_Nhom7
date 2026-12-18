const path = require('node:path');
const { createRequire } = require('node:module');
const appRequire = createRequire(path.resolve(__dirname, '../../app/package.json'));
const { test, expect } = appRequire('@playwright/test');
const { LoginPage } = require('./pages/LoginPage.cjs');
const { RegisterPage } = require('./pages/RegisterPage.cjs');
const { CheckoutPage } = require('./pages/CheckoutPage.cjs');

function watchAuthWrites(page) {
  const requests = [];
  page.on('request', request => {
    if (/accounts:(signUp|signInWithPassword)/.test(request.url())) {
      requests.push(request.url());
    }
  });
  return requests;
}

test('Long: blank login stays on Login and does not call Firebase Auth', async ({ page }) => {
  const authWrites = watchAuthWrites(page);
  const login = new LoginPage(page);
  await login.open();
  await expect(login.submit).toBeVisible();
  await login.submit.click();

  await expect(page).toHaveURL(/\/login(?:\?.*)?$/);
  expect(authWrites).toHaveLength(0);
});

test('Long: login link opens Register', async ({ page }) => {
  const login = new LoginPage(page);
  await login.open();
  await login.registerLink.click();

  await expect(page).toHaveURL(/\/register(?:\?.*)?$/);
  await expect(page.getByTestId('register-full-name')).toBeVisible();
});

test('Long: whitespace-only registration name is rejected before Firebase Auth', async ({ page }) => {
  const authWrites = watchAuthWrites(page);
  const register = new RegisterPage(page);
  await register.open();
  await register.fullName.fill('   ');
  await register.email.fill('long.qa@example.test');
  await register.password.fill('ValidTestPass!');
  await register.phone.fill('0900000000');
  await register.submit.click();

  // RN Web has no visible Alert.alert implementation. The stable observable
  // behavior here is that the form remains open and Auth is never called.
  await expect(register.submit).toBeVisible();
  await expect(page).toHaveURL(/\/register(?:\?.*)?$/);
  await page.waitForTimeout(500);
  expect(authWrites).toHaveLength(0);
});

test('Long: guest cannot place an order or write an Orders document', async ({ page }) => {
  const orderWrites = [];
  page.on('request', request => {
    if (
      request.method() === 'POST' &&
      /\/documents\/Orders(?:[/?]|$)/.test(request.url())
    ) {
      orderWrites.push(request.url());
    }
  });

  const checkout = new CheckoutPage(page);
  await checkout.open();
  await expect(checkout.placeOrder).toBeVisible();
  await checkout.placeOrder.click();

  // RN Web hides Alert.alert; staying on Checkout and sending no Firestore
  // create request are the observable consequences of the guest guard.
  await expect(page).toHaveURL(/\/checkout(?:\?.*)?$/);
  await page.waitForTimeout(500);
  expect(orderWrites).toHaveLength(0);
});
