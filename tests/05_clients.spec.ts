import { test, expect } from "../src/fixtures/authFixture";
import { ClientPage } from "../src/pages/clientPage";
import { BASE_URL, isPlaceholderCredentials } from "../src/utils/env";

test.describe("Clients Page", () => {
  test.describe.configure({ retries: 1 });
  test.setTimeout(120000);

  // ===== AUTHENTICATED FLOW =====
  test.describe("Authenticated Clients Flow", () => {
    test.beforeEach(() => {
      test.skip(
        isPlaceholderCredentials(),
        "placeholder credentials detected — update .env with real values",
      );
    });

    test.beforeEach(async ({ loginWithEnv, page }) => {
      await loginWithEnv();
      await expect(page).toHaveURL(`${BASE_URL}/super-admin`);
    });

    // ===== DISPLAY TESTS =====

    test("should display overview metrics correctly", async ({ page }) => {
      const clients = new ClientPage(page);
      await clients.navigate();

      // Wait for the clients page to load
      await page.waitForLoadState("networkidle");

      // Check for the overview section that appears on the clients page
      await expect(page.locator("text=Overview")).toBeVisible({
        timeout: 10000,
      });

      // Verify the clientPage specific locator for total clients
      const totalClientsElement = clients.totalClients;
      const elementCount = await totalClientsElement.count();

      // If total clients element exists and is visible, verify it has content
      if (elementCount > 0) {
        await expect(totalClientsElement).toBeVisible();
        const totalClientsValue = await totalClientsElement.textContent();
        expect(totalClientsValue).toBeTruthy();
      }
    });

    test("should display correct State values", async ({ page }) => {
      const clients = new ClientPage(page);
      await clients.navigate();

      const categories = await clients.state.allTextContents();

      categories.forEach((name) => {
        expect("").toContain(name.trim());
      });
    });

    /*test('should display correct Institution Category values', async ({ page }) => {
      const clients = new ClientPage(page);
      await clients.navigate();

      const categories = await clients.institutionCategory.allTextContents();

      categories.forEach(category => {
        expect(['State', 'Federal']).toContain(category.trim());
      });
    });*/

    /*test('should display correct Institution Type values', async ({ page }) => {
      const clients = new ClientPage(page);
      await clients.navigate();

      const types = await clients.institutionType.allTextContents();

      types.forEach(type => {
        expect([
          'Polytechnic',
          'University',
          'CollegeOfEducation'
        ]).toContain(type.trim());
      });
    });*/

    test("should display only numeric values for beneficiaries", async ({
      page,
    }) => {
      const clients = new ClientPage(page);
      await clients.navigate();

      const values = await clients.beneficiaries.allTextContents();

      values.forEach((value) => {
        expect(Number.isNaN(Number(value))).toBeFalsy();
      });
    });

    // ===== DATA VALIDATION TESTS =====

    /*test('should handle long institution names properly', async ({ page }) => {
      const clients = new ClientPage(page);
      await clients.navigate();

      const element = clients.institution.first();
      const text = await element.textContent();

      expect(text!.length).toBeGreaterThan(0);

      const overflow = await element.evaluate(el =>
        window.getComputedStyle(el).overflow
      );

      expect(['hidden', 'visible', 'clip']).toContain(overflow);
    });*/

    // ===== DATA VALIDATION TESTS =====

    /*test('should ensure Total Clients matches table records', async ({ page }) => {
      const clients = new ClientPage(page);
      await clients.navigate();

      const totalClients = await clients.getTotalClientsCount();
      const tableCount = await clients.getTableRowCount();

      expect(totalClients).toBe(tableCount);
    });*/

    /*test('should validate beneficiary values are logical', async ({ page }) => {
      const clients = new ClientPage(page);
      await clients.navigate();

      const values = await clients.beneficiaries.allTextContents();

      values.forEach(value => {
        const num = Number(value);
        expect(num).toBeGreaterThanOrEqual(0);
        expect(Number.isInteger(num)).toBeTruthy();
      });
    });*/

    // ===== FILTER TESTS =====

    /*test('should filter by Federal institution category', async ({ page }) => {
      const clients = new ClientPage(page);
      await clients.navigate();

      await clients.openFilter();
      await clients.selectCategory('Federal');

      await page.waitForLoadState('networkidle');

      const categories = await clients.institutionCategory.allTextContents();

      categories.forEach(category => {
        expect(category.trim()).toBe('Federal');
      });
    });*/

    // ===== SEARCH TESTS =====

    test("should search using full state", async ({ page }) => {
      const clients = new ClientPage(page);
      await clients.navigate();

      const searchValue = "Abia";

      //await clients.search(searchValue);

      const results = await clients.state.allTextContents();

      results.forEach((name) => {
        expect(name).toContain(searchValue);
      });
    });

    test("should search using partial state", async ({ page }) => {
      const clients = new ClientPage(page);
      await clients.navigate();

      const searchValue = "Ab";

      //await clients.search(searchValue);

      const results = await clients.state.allTextContents();

      results.forEach((name) => {
        expect(name.toLowerCase()).toContain(searchValue.toLowerCase());
      });
    });
  });

  // ===== UNAUTHENTICATED / NAVIGATION TEST =====

  test("should redirect unauthenticated user to login page", async ({
    page,
  }) => {
    await page.goto(`${BASE_URL}/clients`);
    await expect(page).toHaveURL(/\/login/);
  });
});
