import { test, expect } from '@playwright/test';

const SIDEBAR_ROUTES = [
  { testId: 'nav-dashboard', heading: 'Dashboard', viewTestId: 'dashboard-view' },
  { testId: 'nav-books', heading: 'All Books', viewTestId: 'all-books-view' },
  { testId: 'nav-add-book', heading: 'Add New Book', viewTestId: 'add-book-view' },
  { testId: 'nav-issue-book', heading: 'Issue Books', viewTestId: 'issue-book-view' },
  { testId: 'nav-return-book', heading: 'Return Books', viewTestId: 'return-book-view' },
  { testId: 'nav-students', heading: 'Students', viewTestId: 'students-view' },
  { testId: 'nav-transactions', heading: 'Transactions', viewTestId: 'transactions-view' },
  { testId: 'nav-settings', heading: 'Settings', viewTestId: 'settings-view' },
];

test.describe('Sidebar Navigation Suite', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  });

  test('should open the correct page for every sidebar navigation option', async ({ page }) => {
    for (const route of SIDEBAR_ROUTES) {
      await page.getByTestId(route.testId).click();
      await expect(page.getByTestId('page-heading')).toHaveText(route.heading);
      await expect(page.getByTestId(route.viewTestId)).toBeVisible();
      await expect(page.getByTestId(route.testId)).toHaveAttribute('aria-current', 'page');
    }
  });
});
