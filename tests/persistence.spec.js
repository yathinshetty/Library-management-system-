import { test, expect } from '@playwright/test';

test.describe('LocalStorage Data Persistence', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  });

  test('should preserve newly added book and its Available status after browser refresh', async ({ page }) => {
    await page.getByTestId('nav-add-book').click();

    await page.getByTestId('input-book-id').fill('BK-301');
    await page.getByTestId('input-book-isbn').fill('978-0-321-12521-7');
    await page.getByTestId('input-book-title').fill('Domain-Driven Design');
    await page.getByTestId('input-book-author').fill('Eric Evans');
    await page.getByTestId('input-book-category').selectOption('Software Engineering');
    await page.getByTestId('input-book-year').fill('2003');
    await page.getByTestId('submit-add-book-btn').click();

    await expect(page.getByTestId('add-book-success')).toBeVisible();

    await page.reload();

    await page.getByTestId('nav-books').click();
    const persistedRow = page.getByTestId('book-row-BK-301');
    await expect(persistedRow).toBeVisible();
    await expect(persistedRow).toContainText('Domain-Driven Design');
    await expect(persistedRow).toContainText('Available');

    await page.getByTestId('nav-dashboard').click();
    await expect(page.getByTestId('stat-total-books-value')).toHaveText('9');
    await expect(page.getByTestId('stat-available-books-value')).toHaveText('6');
  });

  test('should preserve Issued book status and transaction record after browser refresh', async ({ page }) => {
    await page.getByTestId('nav-issue-book').click();

    await page.getByTestId('input-issue-student-id').fill('ST-2024-004');
    await page.getByTestId('input-issue-book-id').fill('BK-102');
    await page.getByTestId('submit-issue-book-btn').click();

    await expect(page.getByTestId('issue-book-success')).toBeVisible();

    await page.reload();

    await page.getByTestId('nav-books').click();
    await expect(page.getByTestId('book-row-BK-102')).toContainText('Issued');

    await page.getByTestId('nav-return-book').click();
    await expect(page.getByTestId('return-row-BK-102')).toBeVisible();
  });
});
