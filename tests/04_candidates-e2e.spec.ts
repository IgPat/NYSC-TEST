import { test, expect } from '../src/fixtures/authFixture';
import { BASE_URL, isPlaceholderCredentials } from '../src/utils/env';

// ---------------------------------------------------------------------------
// NAVIGATION: Go to Vetting module
// ---------------------------------------------------------------------------
async function navigateToVetting(page: import('@playwright/test').Page): Promise<void> {
  await page.click('text=Candidates');
  await expect(page).toHaveURL(/\/super-admin\/candidates/);
  await page.waitForLoadState('networkidle');

  const vettingButton = page.locator('text=Vetting');
  await expect(vettingButton).toBeVisible();
  await vettingButton.click();

  await expect(page).toHaveURL(/\/super-admin\/candidates\/.*\/vetting/);
  await page.waitForLoadState('networkidle');

  await expect(page.locator('text=Recommended')).toBeVisible();
  await expect(page.locator('text=Rejected')).toBeVisible();
  await expect(page.locator('text=Approved')).toBeVisible();

  await page.locator('table tbody tr').first().waitFor({ state: 'visible', timeout: 15000 });
}

// ---------------------------------------------------------------------------
// OPEN CANDIDATE DETAILS
// ---------------------------------------------------------------------------
async function openFirstCandidateDetails(
  page: import('@playwright/test').Page,
): Promise<void> {
  const firstRow = page.locator('table tbody tr').first();

  const candidateLink = firstRow.locator('td a, td >> text=/./').first();
  await expect(candidateLink).toBeVisible({ timeout: 20000 });

  await candidateLink.click();

  await page.waitForLoadState('networkidle');

  // Adjust selector if needed
  await expect(page.locator('text=Profile')).toBeVisible();
}

// ---------------------------------------------------------------------------
// OPEN EDIT LOAN REQUEST MODAL
// ---------------------------------------------------------------------------
async function openEditLoanRequest(
  page: import('@playwright/test').Page,
): Promise<import('@playwright/test').Locator> {
  const editButton = page.locator('button:has-text("Edit Loan Request")');
  await expect(editButton).toBeVisible({ timeout: 10000 });
  await editButton.click();

  const modal = page.locator('[role="dialog"]');
  await expect(modal).toBeVisible({ timeout: 10000 });

  await page.waitForTimeout(400);

  return modal;
}

// ---------------------------------------------------------------------------

test.describe('Candidates - Vetting Module (Updated Flow)', () => {
  test.describe.configure({ retries: 1 });
  test.setTimeout(120000);

  test.beforeEach(() => {
    test.skip(
      isPlaceholderCredentials(),
      'placeholder credentials detected — update .env with real values',
    );
  });

  // -------------------------------------------------------------------------
  // APPROVE FLOW
  // -------------------------------------------------------------------------
  test('should approve a candidate via details page with comment and consent', async ({
    loginWithEnv,
    page,
  }) => {
    await test.step('Login as admin', async () => {
      await loginWithEnv();
      await expect(page).toHaveURL(`${BASE_URL}/super-admin`);
    });

    await test.step('Navigate to Vetting', async () => {
      await navigateToVetting(page);
    });

    await test.step('Open candidate details and edit loan request', async () => {
      await openFirstCandidateDetails(page);
      await openEditLoanRequest(page);
    });

    await test.step('Validate enable logic (comment + consent required)', async () => {
      const modal = page.locator('[role="dialog"]');

      const commentInput = modal.locator('textarea');
      const checkbox = modal.locator('input[type="checkbox"]');
      const approveButton = modal.locator('button:has-text("Approve")');

      // Nothing filled
      await expect(approveButton).toBeDisabled();

      // Only consent
      await checkbox.check({ force: true });
      await page.waitForTimeout(200);
      await expect(approveButton).toBeDisabled();

      //await checkbox.uncheck({ force: true });

      // Only comment
      await commentInput.fill('Test comment');
      await page.waitForTimeout(200);
      await expect(approveButton).toBeEnabled();
    });

    await test.step('Approve candidate', async () => {
      const modal = page.locator('[role="dialog"]');
      await modal.locator('button:has-text("Approve")').click();
    });

    /*await test.step('Verify approval success', async () => {
      await expect(page.locator('text=APPROVED successfully')).toBeVisible({ timeout: 10000 });
    });*/
  });

  // -------------------------------------------------------------------------
  // DENY FLOW
  // -------------------------------------------------------------------------
  test('should deny a candidate via details page with comment and consent', async ({
    loginWithEnv,
    page,
  }) => {
    await test.step('Login as admin', async () => {
      await loginWithEnv();
      await expect(page).toHaveURL(`${BASE_URL}/super-admin`);
    });

    await test.step('Navigate to Vetting', async () => {
      await navigateToVetting(page);
    });

    await test.step('Open candidate details and edit loan request', async () => {
      await openFirstCandidateDetails(page);
      await openEditLoanRequest(page);
    });

    await test.step('Validate enable logic (comment + consent required)', async () => {
      const modal = page.locator('[role="dialog"]');

      const commentInput = modal.locator('textarea');
      const checkbox = modal.locator('input[type="checkbox"]');
      const denyButton = modal.locator('button:has-text("Reject")');

      // Nothing filled
      await expect(denyButton).toBeDisabled();
      // Add comment only
      await commentInput.fill('Test comment');
      await page.waitForTimeout(200);
      await expect(denyButton).toBeDisabled();

      // Add consent
      await checkbox.check({ force: true });
      await page.waitForTimeout(200);
      await expect(denyButton).toBeEnabled();

      //await checkbox.uncheck({ force: true });
    });

    await test.step('Reject candidate', async () => {
      const modal = page.locator('[role="dialog"]');
      await modal.locator('button:has-text("Reject")').click();
    });

    /*await test.step('Verify denial success', async () => {
      await expect(page.locator('text=DISAPPROVED successfully')).toBeVisible({ timeout: 10000 });
    });*/
  });

  // -------------------------------------------------------------------------
  // NEGATIVE TEST
  // -------------------------------------------------------------------------
  test('should keep action buttons disabled unless both comment and consent are provided', async ({
    loginWithEnv,
    page,
  }) => {
    await test.step('Login and navigate to Vetting', async () => {
      await loginWithEnv();
      await expect(page).toHaveURL(`${BASE_URL}/super-admin`);
      await navigateToVetting(page);
    });

    await test.step('Open candidate and edit loan request', async () => {
      await openFirstCandidateDetails(page);
      await openEditLoanRequest(page);
    });

    await test.step('Validate disabled states', async () => {
      const modal = page.locator('[role="dialog"]');

      const commentInput = modal.locator('textarea');
      const checkbox = modal.locator('input[type="checkbox"]');
      const approveButton = modal.locator('button:has-text("Approve")');

      // Nothing filled
      await expect(approveButton).toBeDisabled();

      // Only consent
      await checkbox.check({ force: true });
      await page.waitForTimeout(200);
      await expect(approveButton).toBeDisabled();

      await checkbox.uncheck({ force: true });

      // Only comment
      await commentInput.fill('Test comment');
      await page.waitForTimeout(200);
      await expect(approveButton).toBeDisabled();
    });

    await test.step('Close modal safely', async () => {
      const modal = page.locator('[role="dialog"]');
      await page.keyboard.press('Escape');
      await expect(modal).not.toBeVisible({ timeout: 8000 });
    });
  });
});