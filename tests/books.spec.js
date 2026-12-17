import { test, expect } from '@playwright/test';

test.describe('Book Management Module', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  });

  test('should add a new book and reflect it in All Books and Dashboard statistics', async ({ page }) => {
    await page.getByTestId('nav-add-book').click();
    await expect(page.getByTestId('add-book-view')).toBeVisible();

    await page.getByLabel(/Book ID/i).fill('BK-201');
    await page.getByLabel(/ISBN Number/i).fill('978-0-13-468599-1');
    await page.getByLabel(/Book Title/i).fill('Effective Java');
    await page.getByLabel(/Author Name/i).fill('Joshua Bloch');
    await page.getByLabel(/Category/i).selectOption('Software Engineering');
    await page.getByLabel(/Publication Year/i).fill('2018');

    await page.getByTestId('submit-add-book-btn').click();

    await expect(page.getByTestId('add-book-success')).toBeVisible();
    await expect(page.getByTestId('add-book-success')).toContainText('Effective Java');

    await page.getByTestId('nav-books').click();
    const newRow = page.getByTestId('book-row-BK-201');
    await expect(newRow).toBeVisible();
    await expect(newRow).toContainText('Effective Java');
    await expect(newRow).toContainText('Joshua Bloch');
    await expect(newRow).toContainText('Available');

    await page.getByTestId('nav-dashboard').click();
    await expect(page.getByTestId('stat-total-books-value')).toHaveText('9');
    await expect(page.getByTestId('stat-available-books-value')).toHaveText('6');
  });

  test('should reject duplicate Book IDs with a validation error', async ({ page }) => {
    await page.getByTestId('nav-add-book').click();

    await page.getByTestId('input-book-id').fill('BK-101');
    await page.getByTestId('input-book-isbn').fill('978-0-13-110362-7');
    await page.getByTestId('input-book-title').fill('The C Programming Language');
    await page.getByTestId('input-book-author').fill('Brian Kernighan');
    await page.getByTestId('input-book-year').fill('1988');

    await page.getByTestId('submit-add-book-btn').click();

    await expect(page.getByTestId('add-book-error')).toBeVisible();
    await expect(page.getByTestId('error-book-id')).toContainText('already exists');
  });

  test('should validate required fields and invalid publication year on Add New Book form', async ({ page }) => {
    await page.getByTestId('nav-add-book').click();

    await page.getByTestId('submit-add-book-btn').click();
    await expect(page.getByTestId('add-book-error')).toBeVisible();
    await expect(page.getByTestId('error-book-id')).toContainText('Book ID is required');
    await expect(page.getByTestId('error-book-title')).toContainText('Book Title is required');
    await expect(page.getByTestId('error-book-author')).toContainText('Author Name is required');
    await expect(page.getByTestId('error-book-year')).toContainText('Publication Year is required');
    await expect(page.getByTestId('error-book-isbn')).toContainText('ISBN Number is required');

    await page.getByTestId('input-book-id').fill('BK-202');
    await page.getByTestId('input-book-isbn').fill('978-0-13-110362-7');
    await page.getByTestId('input-book-title').fill('Invalid Year Book');
    await page.getByTestId('input-book-author').fill('Test Author');
    await page.getByTestId('input-book-year').fill('1200');
    await page.getByTestId('submit-add-book-btn').click();

    await expect(page.getByTestId('error-book-year')).toContainText('between 1450');
  });

  test('should search books by title, author, or ID and handle no-match empty state', async ({ page }) => {
    await page.getByTestId('nav-books').click();

    const searchInput = page.getByTestId('books-search-input');
    await searchInput.fill('Clean Code');
    await expect(page.getByTestId('book-row-BK-101')).toBeVisible();
    await expect(page.getByTestId('books-table').locator('tbody tr')).toHaveCount(1);

    await searchInput.fill('Cormen');
    await expect(page.getByTestId('book-row-BK-102')).toBeVisible();
    await expect(page.getByTestId('books-table').locator('tbody tr')).toHaveCount(1);

    await searchInput.fill('NON-EXISTENT-BOOK-XYZ');
    await expect(page.getByTestId('books-empty-state')).toBeVisible();
    await expect(page.getByTestId('books-empty-state')).toContainText('No books found');

    await page.getByTestId('books-empty-clear-btn').click();
    await expect(page.getByTestId('books-table').locator('tbody tr')).toHaveCount(8);
  });

  test('should edit an existing book details', async ({ page }) => {
    await page.getByTestId('nav-books').click();

    await page.getByTestId('edit-book-BK-101').click();
    await expect(page.getByTestId('edit-book-modal')).toBeVisible();

    await page.getByTestId('edit-book-title-input').fill('Clean Code (2nd Edition)');
    await page.getByTestId('edit-book-year-input').fill('2024');
    await page.getByTestId('save-edit-book-btn').click();

    await expect(page.getByTestId('edit-book-modal')).toBeHidden();
    await expect(page.getByTestId('books-action-success')).toContainText('Clean Code (2nd Edition)');
    await expect(page.getByTestId('book-row-BK-101')).toContainText('Clean Code (2nd Edition)');
    await expect(page.getByTestId('book-row-BK-101')).toContainText('2024');
  });

  test('should delete a book and update catalog and dashboard totals', async ({ page }) => {
    await page.getByTestId('nav-books').click();
    await expect(page.getByTestId('book-row-BK-108')).toBeVisible();

    await page.getByTestId('delete-book-BK-108').click();
    await expect(page.getByTestId('delete-book-modal')).toBeVisible();
    await page.getByTestId('confirm-delete-book-btn').click();

    await expect(page.getByTestId('delete-book-modal')).toBeHidden();
    await expect(page.getByTestId('book-row-BK-108')).toHaveCount(0);
    await expect(page.getByTestId('books-action-success')).toContainText('BK-108');

    await page.getByTestId('nav-dashboard').click();
    await expect(page.getByTestId('stat-total-books-value')).toHaveText('7');
    await expect(page.getByTestId('stat-available-books-value')).toHaveText('4');
  });
});
