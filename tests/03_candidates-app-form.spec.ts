import { test, expect } from "../src/fixtures/authFixture";
import { BrowserContext, Page } from "@playwright/test";
import { BASE_URL, isPlaceholderCredentials } from "../src/utils/env";

// End-to-end flow for the candidates application form.
// Covers: copying the link, landing page, policy consent, and form visibility.

// ---------------------------------------------------------------------------
// Shared helper — navigates admin to candidates, copies the application link.
// ---------------------------------------------------------------------------
async function copyApplicationLink(
  page: Page,
  context: BrowserContext,
): Promise<string> {
  await context.grantPermissions([
    "clipboard-read",
    "clipboard-write",
    "geolocation",
  ]);

  await page.click("text=Candidates");
  await expect(page).toHaveURL(/\/super-admin\/candidates/);
  await page.waitForLoadState("networkidle");

  const copyButton = page.locator("button", { hasText: "Copy link" });
  await copyButton.waitFor({ state: "visible", timeout: 10000 });
  await expect(copyButton).toBeEnabled();
  await copyButton.click();

  await expect(page.locator("text=Link copied")).toBeVisible({ timeout: 5000 });

  // FIX (flakiness): the clipboard write API is async — the toast appearing does
  // not guarantee the value is ready. A short settle wait prevents a race where
  // readText() returns an empty string.
  await page.waitForTimeout(500);

  return page.evaluate(() => navigator.clipboard.readText());
}

// ---------------------------------------------------------------------------
// Approval helper — polls through any consent screens that appear on a fresh
// browser visit before "Take Application" becomes reachable.
// No-op when the link lands directly on the Take Application screen.
// ---------------------------------------------------------------------------
async function completeApprovalFlow(page: Page): Promise<void> {
  const approvalSelectors = [
    'button:has-text("I Agree")',
    'button:has-text("Agree")',
    'button:has-text("Accept")',
    'button:has-text("Continue")',
    'button:has-text("Proceed")',
    'button:has-text("Next")',
  ];

  const takeApplicationLink = page.locator(
    '//a[normalize-space()="Take Application"]',
  );
  const MAX_ROUNDS = 15;

  for (let round = 0; round < MAX_ROUNDS; round++) {
    // FIX (flakiness): let the page settle at the start of each round before
    // querying visibility — prevents false negatives during page transitions
    await page.waitForLoadState("domcontentloaded");

    if (await takeApplicationLink.isVisible()) break;

    const uncheckedBoxes = page.locator('input[type="checkbox"]:not(:checked)');
    const boxCount = await uncheckedBoxes.count();
    for (let i = 0; i < boxCount; i++) {
      await uncheckedBoxes.nth(i).check();
    }

    let clicked = false;
    for (const selector of approvalSelectors) {
      const btn = page.locator(selector);
      if (await btn.isVisible()) {
        await btn.click();
        await page.waitForLoadState("networkidle");
        clicked = true;
        break;
      }
    }

    if (!clicked) await page.waitForTimeout(800);
  }
}

// ---------------------------------------------------------------------------

test.describe("Candidates - Application Form", () => {
  test.describe.configure({ retries: 1 });
  test.setTimeout(120000);

  test.beforeEach(() => {
    test.skip(
      isPlaceholderCredentials(),
      "placeholder credentials detected — update .env with real values to run these tests",
    );
  });

  // ── Test 1: admin copies the application link ───────────────────────────
  test("should login, open candidates page and copy application link", async ({
    loginWithEnv,
    page,
    context,
  }) => {
    await test.step("Login as admin", async () => {
      await loginWithEnv();
      await expect(page).toHaveURL(`${BASE_URL}/super-admin`);
    });

    let applicationLink: string;
    await test.step("Navigate to candidates and copy link", async () => {
      applicationLink = await copyApplicationLink(page, context);
      await test.info().attach("copied-application-link", {
        body: applicationLink,
        contentType: "text/plain",
      });
    });

    await test.step("Verify copied value is a valid URL", async () => {
      expect(applicationLink!).toMatch(/^https?:\/\//);
    });
  });

  // ── Test 2: open link → Take Application → policy page visible ───────────
  test("should open application link and reach the policy consent page", async ({
    loginWithEnv,
    page,
    context,
  }) => {
    await test.step("Login as admin", async () => {
      await loginWithEnv();
      await expect(page).toHaveURL(`${BASE_URL}/super-admin`);
    });

    let applicationLink: string;
    await test.step("Copy application link", async () => {
      applicationLink = await copyApplicationLink(page, context);
      await test.info().attach("application-link-under-test", {
        body: applicationLink,
        contentType: "text/plain",
      });
    });

    const candidatePage = await context.newPage();

    await test.step("Open application link in candidate tab", async () => {
      await candidatePage.goto(applicationLink!, {
        waitUntil: "load",
        timeout: 60000,
      });
      await candidatePage.waitForLoadState("networkidle");
    });

    /*await test.step('Handle any first-visit approval screens', async () => {
      await completeApprovalFlow(candidatePage);
    });*/

    await test.step("Verify policy consent page loads directly", async () => {
      const policyCheckbox = candidatePage.locator('input[type="checkbox"]');

      await expect(policyCheckbox).toBeVisible({ timeout: 15000 });

      const screenshot = await candidatePage.screenshot({ fullPage: true });
      await test.info().attach("policy-page-screenshot", {
        body: screenshot,
        contentType: "image/png",
      });
    });

    //await candidatePage.close();
  });

  // ── Test 3: complete full application flow through to form ───────────────
  test("candidate should complete the policy consent and reach the application form", async ({
    loginWithEnv,
    page,
    context,
  }) => {
    await loginWithEnv();

    let applicationLink: string;
    await test.step("Copy application link", async () => {
      applicationLink = await copyApplicationLink(page, context);
    });

    const candidatePage = await context.newPage();

    await test.step("Open candidate application link", async () => {
      await candidatePage.goto(applicationLink!, {
        waitUntil: "load",
        timeout: 60000,
      });
      await candidatePage.waitForLoadState("networkidle");
    });

    /*await test.step('Handle any first-visit approval screens', async () => {
      await completeApprovalFlow(candidatePage);
    });*/

    await test.step("Accept policy and click Apply", async () => {
      const policyCheckbox = candidatePage
        .locator("text=By proceeding, you consent")
        .locator("xpath=ancestor::label");

      await policyCheckbox.scrollIntoViewIfNeeded();
      await policyCheckbox.click();

      const applyButton = candidatePage.locator('button:has-text("Apply")');
      await expect(applyButton).toBeVisible();
      await expect(applyButton).toBeEnabled();
      await applyButton.click();

      // FIX (flakiness): Apply click triggers a full page navigation to the form;
      // wait for networkidle so the next step doesn't query a half-rendered page
      await candidatePage.waitForLoadState("networkidle");
    });

    /*await test.step('Validate application form is visible with required fields', async () => {
      // FIX (flakiness): networkidle moved to BEFORE field checks — previously it
      // was at the end, meaning field assertions ran against a page still loading
      await candidatePage.waitForLoadState('networkidle');

      const formContainer = candidatePage.locator('form');
      await expect(formContainer).toBeVisible({ timeout: 20000 });

      const requiredFields = [
        candidatePage.locator('input[name="689c43b2779c915d42e7665f"]'),
        candidatePage.locator('input[name="689c43b2779c915d42e76662"]'),
        candidatePage.locator('input[name="689c43b2779c915d42e76665"]'),
        candidatePage.locator('input[name="689c43b5779c915d42e766d1"]'),
      ];

      for (const field of requiredFields) {
        await expect(field).toBeVisible({ timeout: 10000 });
      }

      const screenshot = await candidatePage.screenshot({ fullPage: true });
      await test.info().attach('form-page-screenshot', {
        body: screenshot,
        contentType: 'image/png',
      });
    });*/

    await candidatePage.close();
  });

  test("candidate should complete the policy consent, enter code and reach the application form", async ({
    loginWithEnv,
    page,
    context,
  }) => {
    await loginWithEnv();

    let applicationLink: string;
    await test.step("Copy application link", async () => {
      applicationLink = await copyApplicationLink(page, context);
    });

    const candidatePage = await context.newPage();

    await test.step("Open candidate application link", async () => {
      await candidatePage.goto(applicationLink!, {
        waitUntil: "load",
        timeout: 60000,
      });
      await candidatePage.waitForLoadState("networkidle");
    });

    /*await test.step('Handle any first-visit approval screens', async () => {
      await completeApprovalFlow(candidatePage);
    });*/

    await test.step("Accept policy and click Apply", async () => {
      const policyCheckbox = candidatePage
        .locator("text=By proceeding, you consent")
        .locator("xpath=ancestor::label");

      await policyCheckbox.scrollIntoViewIfNeeded();
      await policyCheckbox.click();

      const applyButton = candidatePage.locator('button:has-text("Apply")');
      await expect(applyButton).toBeVisible();
      await expect(applyButton).toBeEnabled();
      await applyButton.click();

      // FIX (flakiness): Apply click triggers a full page navigation to the form;
      // wait for networkidle so the next step doesn't query a half-rendered page
      await candidatePage.waitForLoadState("networkidle");
    });
    await test.step("Enter user code and proceed", async () => {
      // Declare the locators
      const commentInput = candidatePage.getByRole("textbox", {
        name: "User ID/Phone Number",
      });
      const approveButton = candidatePage.locator(
        'button:has-text("Continue Application")',
      );

      // ✅ Use the declared locators
      await expect(commentInput).toBeVisible({ timeout: 30000 });
      await commentInput.fill("G1DYRKEI0B", { timeout: 10000 });

      await expect(approveButton).toBeEnabled({ timeout: 10000 });

      // Proper navigation handling
      await Promise.all([
        //candidatePage.waitForURL('**/candidate/**/G1DYRKEI0B'),
        approveButton.click(),
      ]);

      await candidatePage.waitForLoadState("networkidle");
    });

    await test.step('Validate application form is visible', async () => {
    const formContainer = candidatePage.locator('form');
    await expect(formContainer).toBeVisible({ timeout: 20000 });

    // Example required fields
    const requiredFields = [
      candidatePage.locator('input[name="69649f40b5bc25b97a654df4"]'),
      candidatePage.locator('input[name="69649f2ab5bc25b97a654bef"]'),
    ];

    for (const field of requiredFields) {
      await expect(field).toBeVisible();
    }

    const screenshot = await candidatePage.screenshot({ fullPage: true });
    await test.info().attach('form-page', {
      body: screenshot,
      contentType: 'image/png',
    });
  });

    await candidatePage.close();
  });

  // ── NEGATIVE: Apply button disabled without policy consent ───────────────
  test("should not enable Apply button when policy checkbox is not accepted", async ({
    loginWithEnv,
    page,
    context,
  }) => {
    await test.step("Login as admin", async () => {
      await loginWithEnv();
      await expect(page).toHaveURL(`${BASE_URL}/super-admin`);
    });

    let applicationLink: string;
    await test.step("Copy application link", async () => {
      applicationLink = await copyApplicationLink(page, context);
      await test.info().attach("application-link-under-test", {
        body: applicationLink,
        contentType: "text/plain",
      });
    });

    const candidatePage = await context.newPage();

    await test.step("Open application link in candidate tab", async () => {
      await candidatePage.goto(applicationLink!, {
        waitUntil: "load",
        timeout: 60000,
      });
      await candidatePage.waitForLoadState("networkidle");
    });

    await test.step("Verify Apply is disabled when checkbox is not checked", async () => {
      // const policyCheckbox = candidatePage.locator('input[type="checkbox"]');
      const policyCheckbox = candidatePage
        .locator("text=By proceeding, you consent")
        .locator("xpath=ancestor::label");

      await policyCheckbox.scrollIntoViewIfNeeded();
      await expect(policyCheckbox).not.toBeChecked();

      const applyButton = candidatePage.locator('button:has-text("Apply")');
      await expect(applyButton).toBeVisible();
      await expect(applyButton).toBeDisabled();
    });

    await candidatePage.close();
  });

  // ── NEGATIVE: invalid/nonexistent application link ───────────────────────
  // No admin login needed — purely tests frontend error handling for a bad URL
  test("should show an error state when navigating to an invalid application link", async ({
    context,
  }) => {
    const invalidLink = `${BASE_URL}/candidate/000000000000000000000000/details`;
    const candidatePage = await context.newPage();

    await test.step("Navigate to invalid application link", async () => {
      await candidatePage.goto(invalidLink, {
        waitUntil: "load",
        timeout: 30000,
      });
      await candidatePage.waitForLoadState("networkidle");

      // FIX (flakiness): client-side routers may redirect asynchronously after
      // networkidle; brief wait ensures any JS-driven redirect has completed
      await candidatePage.waitForTimeout(1000);
    });

    await test.step("Verify error state is shown and form is not accessible", async () => {
      const errorIndicators = [
        candidatePage.locator("text=/not found/i"),
        candidatePage.locator("text=/invalid/i"),
        candidatePage.locator("text=/error/i"),
        candidatePage.locator("text=/404/i"),
        candidatePage.locator("text=/does not exist/i"),
      ];

      let errorFound = false;
      for (const indicator of errorIndicators) {
        if (await indicator.isVisible()) {
          errorFound = true;
          break;
        }
      }

      const applicationForm = candidatePage.locator("form");
      const formVisible = await applicationForm.isVisible();
      expect(formVisible).toBeFalsy();

      const redirectedToSafeRoute =
        candidatePage.url().includes("/login") ||
        candidatePage.url().includes("/home");
      expect(errorFound || redirectedToSafeRoute).toBeTruthy();
    });

    await candidatePage.close();
  });
});
