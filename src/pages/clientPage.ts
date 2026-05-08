import { Locator, Page } from '@playwright/test';

export class ClientPage {
  readonly page: Page;
  readonly institutionCategory: Locator;
  readonly institutionType: Locator;
  readonly beneficiaries: Locator;
  readonly state: Locator;
  readonly overview: Locator;

  readonly filterButton: Locator;
  readonly searchInput: Locator;
  readonly totalClients: Locator;
  readonly tableRows: Locator;

  constructor(page: Page) {
    this.page = page;

    this.institutionCategory = page.locator('td.institution-category');
    this.institutionType = page.locator('td.institution-type');
    this.beneficiaries = page.locator('td.beneficiaries');
    this.state = page.locator('td.state');

    this.filterButton = page.locator('#filter-button');
    this.searchInput = page.locator('#search-input');
    this.totalClients = page.locator('#total-clients');
    this.tableRows = page.locator('table tbody tr');
    this.overview = page.locator('.css-1egmlya');
  }

  async navigate() {
    await this.page.goto('/clients');
  }

  async getTotalClientsCount(): Promise<number> {
    const text = await this.totalClients.textContent();
    return parseInt(text || '0');
  }

  async getTableRowCount(): Promise<number> {
    return await this.tableRows.count();
  }

  async openFilter() {
    await this.filterButton.click();
  }

  async selectCategory(category: string) {
    await this.page.click(`text=${category}`);
  }

  async search(value: string) {
    await this.searchInput.fill(value);
    await this.searchInput.press('Enter');
    await this.page.waitForLoadState('networkidle');
  }
}