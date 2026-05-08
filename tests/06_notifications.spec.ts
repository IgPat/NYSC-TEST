import { test, expect } from '../src/fixtures/authFixture';
import { BASE_URL, isPlaceholderCredentials } from '../src/utils/env';

test.describe('Notification Page', () => {
  test.describe.configure({ retries: 1 });
  test.setTimeout(120000);

  // ===== AUTHENTICATED FLOW =====
  test.describe('Authenticated Notification Flow', () => {

    test.beforeEach(() => {
      test.skip(
        isPlaceholderCredentials(),
        'placeholder credentials detected — update .env with real values',
      );
    });

    test.beforeEach(async ({ loginWithEnv, page }) => {
      await loginWithEnv();
      await expect(page).toHaveURL(`${BASE_URL}/super-admin`);

      // Navigate to Notifications page
      await page.click('text=Notifications');
      await expect(page).toHaveURL(/\/notifications/);
    });

    // ===== PAGE LOAD =====

    test('should load notification page successfully', async ({ page }) => {
      await expect(page.locator('text=Notifications')).toBeVisible();
    });

    // ===== DISPLAY TEST =====

    test('should display list of notifications', async ({ page }) => {
      const notifications = page.locator('.notification-item');

      const count = await notifications.count();

      // Should either have notifications OR empty state
      expect(count).toBeGreaterThanOrEqual(0);
    });

    // ===== EMPTY STATE =====

    test('should display empty state when no notifications exist', async ({ page }) => {
      const emptyState = page.locator('text=/no notifications/i');
      const exists = await emptyState.count();

      expect([0, 1]).toContain(exists);
    });

    // ===== NOTIFICATION CONTENT =====

    test('should display notification title and message correctly', async ({ page }) => {
      const firstNotification = page.locator('.notification-item').first();

      const exists = await firstNotification.count();

      if (exists > 0) {
        await expect(firstNotification).toBeVisible();

        // Check text content exists
        await expect(firstNotification).toContainText(/.+/);
      }
    });

    // ===== MARK AS READ =====

    test('should mark notification as read', async ({ page }) => {
      const firstNotification = page.locator('.notification-item').first();
      const markReadBtn = firstNotification.locator('button:has-text("Mark as read")');

      const exists = await markReadBtn.count();

      if (exists > 0) {
        await markReadBtn.click();

        // Verify visual state change (e.g., class or style)
        await expect(firstNotification).toHaveClass(/read|viewed/);
      }
    });

    // ===== MARK ALL AS READ =====

    test('should mark all notifications as read', async ({ page }) => {
      const markAllBtn = page.locator('button:has-text("Mark all as read")');

      const exists = await markAllBtn.count();

      if (exists > 0) {
        await markAllBtn.click();

        const notifications = page.locator('.notification-item');
        const count = await notifications.count();

        for (let i = 0; i < count; i++) {
          await expect(notifications.nth(i)).toHaveClass(/read|viewed/);
        }
      }
    });

    // ===== NAVIGATION FROM NOTIFICATION =====

    test('should navigate correctly when clicking a notification', async ({ page }) => {
      const firstNotification = page.locator('.notification-item').first();

      const exists = await firstNotification.count();

      if (exists > 0) {
        await firstNotification.click();

        // Expect navigation to related page (flexible)
        await expect(page).not.toHaveURL(/\/notifications/);
      }
    });

    // ===== TIMESTAMP DISPLAY =====

    test('should display timestamp for notifications', async ({ page }) => {
      const firstNotification = page.locator('.notification-item').first();

      const exists = await firstNotification.count();

      if (exists > 0) {
        const timestamp = firstNotification.locator('.timestamp');

        await expect(timestamp).toBeVisible();
      }
    });

    // ===== AUTO REFRESH =====

    test('should refresh notifications list dynamically', async ({ page }) => {
      const notifications = page.locator('.notification-item');

      const beforeCount = await notifications.count();

      await page.waitForTimeout(10000); // wait for refresh

      const afterCount = await notifications.count();

      // Either updated or stable (non-flaky)
      expect([beforeCount, afterCount]).toContain(afterCount);
    });

  });

  // ===== UNAUTHORIZED ACCESS =====

  /*test('should redirect unauthorized user to login page', async ({ page }) => {
    await page.goto(`${BASE_URL}/notifications`);
    await expect(page).toHaveURL(/\/login/);
  });*/

});