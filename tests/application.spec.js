import { test, expect } from '@playwright/test';

test.describe('Application Loading & Initial Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  });

  test('should open the application successfully with correct title and sidebar branding', async ({ page }) => {
    await expect(page).toHaveTitle(/LibraFlow/i);
    await expect(page.getByTestId('sidebar')).toBeVisible();
    await expect(page.getByTestId('sidebar-brand')).toContainText('LibraFlow');
    await expect(page.getByTestId('page-heading')).toHaveText('Dashboard');
  });

  test('should display the dashboard with accurate initial seed statistics and overview sections', async ({ page }) => {
    await expect(page.getByTestId('dashboard-view')).toBeVisible();
    await expect(page.getByTestId('stat-total-books-value')).toHaveText('8');
    await expect(page.getByTestId('stat-available-books-value')).toHaveText('5');
    await expect(page.getByTestId('stat-issued-books-value')).toHaveText('3');
    await expect(page.getByTestId('stat-total-students-value')).toHaveText('6');

    await expect(page.getByTestId('availability-overview')).toBeVisible();
    await expect(page.getByTestId('recent-added-books')).toBeVisible();
    await expect(page.getByTestId('recent-issued-books')).toBeVisible();
    await expect(page.getByTestId('recent-transactions')).toBeVisible();
  });

  test('should navigate using sidebar links and update active view', async ({ page }) => {
    await page.getByTestId('nav-books').click();
    await expect(page.getByTestId('page-heading')).toHaveText('All Books');
    await expect(page.getByTestId('all-books-view')).toBeVisible();

    await page.getByTestId('nav-students').click();
    await expect(page.getByTestId('page-heading')).toHaveText('Students');
    await expect(page.getByTestId('students-view')).toBeVisible();

    await page.getByTestId('nav-dashboard').click();
    await expect(page.getByTestId('page-heading')).toHaveText('Dashboard');
    await expect(page.getByTestId('dashboard-view')).toBeVisible();
  });
});
