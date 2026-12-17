import { test, expect } from '@playwright/test';

test.describe('Book Issuing Module', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await page.getByTestId('nav-issue-book').click();
    await expect(page.getByTestId('issue-book-view')).toBeVisible();
  });

  test('should issue an available book, update book status to Issued, and record transaction', async ({ page }) => {
    await page.getByLabel(/Student ID/i).fill('ST-2024-002');
    await expect(page.getByLabel(/Student Name/i)).toHaveValue('Priya Nair');

    await page.getByLabel(/Book ID/i).fill('BK-101');
    await page.getByTestId('submit-issue-book-btn').click();

    await expect(page.getByTestId('issue-book-success')).toBeVisible();
    await expect(page.getByTestId('issue-book-success')).toContainText('BK-101');

    await page.getByTestId('nav-books').click();
    await expect(page.getByTestId('book-row-BK-101')).toContainText('Issued');

    await page.getByTestId('nav-dashboard').click();
    await expect(page.getByTestId('stat-available-books-value')).toHaveText('4');
    await expect(page.getByTestId('stat-issued-books-value')).toHaveText('4');

    await page.getByTestId('nav-transactions').click();
    const firstTransaction = page.getByTestId('transactions-table').locator('tbody tr').first();
    await expect(firstTransaction).toContainText('Priya Nair');
    await expect(firstTransaction).toContainText('BK-101');
    await expect(firstTransaction).toContainText('Issued');
  });

  test('should prevent issuing a book that is already Issued', async ({ page }) => {
    await page.getByTestId('input-issue-student-id').fill('ST-2024-001');
    await page.getByTestId('input-issue-book-id').fill('BK-103');
    await page.getByTestId('submit-issue-book-btn').click();

    await expect(page.getByTestId('issue-book-error')).toBeVisible();
    await expect(page.getByTestId('issue-book-error')).toContainText('unavailable');
  });

  test('should validate required fields and reject invalid date range on Issue Books form', async ({ page }) => {
    await page.getByTestId('submit-issue-book-btn').click();
    await expect(page.getByTestId('issue-book-error')).toBeVisible();
    await expect(page.getByTestId('issue-book-error')).toContainText('All fields');

    await page.getByTestId('input-issue-student-id').fill('ST-2024-001');
    await page.getByTestId('input-issue-book-id').fill('BK-101');
    await page.getByTestId('input-issue-date').fill('2026-12-10');
    await page.getByTestId('input-due-date').fill('2026-12-05');
    await page.getByTestId('submit-issue-book-btn').click();

    await expect(page.getByTestId('issue-book-error')).toBeVisible();
    await expect(page.getByTestId('issue-book-error')).toContainText('Due Date cannot be earlier');
  });
});
