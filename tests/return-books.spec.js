import { test, expect } from '@playwright/test';

test.describe('Book Return Module', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await page.getByTestId('nav-return-book').click();
    await expect(page.getByTestId('return-book-view')).toBeVisible();
  });

  test('should return an issued book, change status to Available, and update transaction history', async ({ page }) => {
    await expect(page.getByTestId('return-row-BK-103')).toBeVisible();

    await page.getByTestId('return-book-btn-BK-103').click();

    await expect(page.getByTestId('return-book-success')).toBeVisible();
    await expect(page.getByTestId('return-book-success')).toContainText('BK-103');
    await expect(page.getByTestId('return-row-BK-103')).toHaveCount(0);

    await page.getByTestId('nav-books').click();
    await expect(page.getByTestId('book-row-BK-103')).toContainText('Available');

    await page.getByTestId('nav-dashboard').click();
    await expect(page.getByTestId('stat-available-books-value')).toHaveText('6');
    await expect(page.getByTestId('stat-issued-books-value')).toHaveText('2');

    await page.getByTestId('nav-transactions').click();
    await expect(page.getByTestId('transaction-row-TXN-1003')).toContainText('Returned');
  });

  test('should filter currently issued books by Student ID or Book ID', async ({ page }) => {
    const searchInput = page.getByTestId('return-search-input');
    await searchInput.fill('ST-2024-003');

    await expect(page.getByTestId('return-row-BK-104')).toBeVisible();
    await expect(page.getByTestId('return-books-table').locator('tbody tr')).toHaveCount(1);
  });

  test('should prevent returning a book that has not been issued', async ({ page }) => {
    await page.getByTestId('input-return-book-id').fill('BK-101');
    await page.getByTestId('quick-return-submit').click();

    await expect(page.getByTestId('return-book-error')).toBeVisible();
    await expect(page.getByTestId('return-book-error')).toContainText('has not been issued');

    await page.getByTestId('input-return-book-id').fill('BK-999');
    await page.getByTestId('quick-return-submit').click();

    await expect(page.getByTestId('return-book-error')).toBeVisible();
    await expect(page.getByTestId('return-book-error')).toContainText('not found');
  });
});
