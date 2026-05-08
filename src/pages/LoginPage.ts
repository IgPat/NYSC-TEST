import { Locator, Page } from '@playwright/test';

export class LoginPage {
  readonly page: Page;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.emailInput = page.locator('#email');
    this.passwordInput = page.locator('#password');
    this.loginButton = page.locator('button[type="submit"]');
  }

  /**
   * Navigates to the login page URL.
   */
  async navigate() {
    await this.page.goto('/login', { waitUntil: 'load', timeout: 60000 });
  }

  /**
   * Performs login with provided credentials.
   * [CHANGED] now waits for the submit button to become enabled before clicking —
   * the front-end validates inputs and keeps the button disabled until both fields
   * pass validation, so clicking immediately could silently no-op.
   */
  async login(email: string, password: string) {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    const enabledButton = this.page.locator('button[type="submit"]:not([disabled])');
    await enabledButton.waitFor({ state: 'visible', timeout: 15000 });
    await enabledButton.click();
  }
}