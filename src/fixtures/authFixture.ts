import { test as base } from '@playwright/test';
// [CHANGED] import LoginPage so the fixture delegates to the POM instead of
// duplicating #email / #password / button[type="submit"] selectors inline
import { LoginPage } from '../pages/LoginPage';

// Extend base test with our custom fixtures
export const test = base.extend<{
  loginAs: (email: string, password: string) => Promise<void>;
  loginWithEnv: () => Promise<void>;
}>({
  // [CHANGED] uses LoginPage.navigate() + LoginPage.login() — selectors now live
  // in one place (LoginPage) instead of being repeated here and in tests
  loginAs: async ({ page }, use) => {
    await use(async (email: string, password: string) => {
      const loginPage = new LoginPage(page);
      await loginPage.navigate();
      await loginPage.login(email, password);
    });
  },

  // convenience fixture that logs in with credentials defined in env
  loginWithEnv: async ({ loginAs }, use) => {
    await use(async () => {
      const user = process.env.EMAIL || '';
      const pass = process.env.PASSWORD || '';
      await loginAs(user, pass);
    });
  },
});

export const expect = test.expect;