import { test, expect } from '@playwright/test';

test.describe('Student Management Module', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
    await page.getByTestId('nav-students').click();
    await expect(page.getByTestId('students-view')).toBeVisible();
  });

  test('should add a new student and update Dashboard student count', async ({ page }) => {
    await page.getByTestId('open-add-student-btn').click();
    const modal = page.getByTestId('student-form-modal');
    await expect(modal).toBeVisible();

    await modal.getByLabel(/Student ID/i).fill('ST-2024-007');
    await modal.getByLabel(/Student Name/i).fill('Kavya Menon');
    await modal.getByLabel(/Email/i).fill('kavya.menon@university.edu');
    await modal.getByLabel(/Department/i).selectOption('Computer Science');
    await modal.getByTestId('submit-student-form-btn').click();

    await expect(modal).toBeHidden();
    await expect(page.getByTestId('students-action-success')).toContainText('Kavya Menon');

    const newStudentRow = page.getByTestId('student-row-ST-2024-007');
    await expect(newStudentRow).toBeVisible();
    await expect(newStudentRow).toContainText('kavya.menon@university.edu');

    await page.getByTestId('nav-dashboard').click();
    await expect(page.getByTestId('stat-total-students-value')).toHaveText('7');
  });

  test('should reject duplicate Student IDs and validate required fields', async ({ page }) => {
    await page.getByTestId('open-add-student-btn').click();
    await expect(page.getByTestId('student-form-modal')).toBeVisible();

    await page.getByTestId('submit-student-form-btn').click();
    await expect(page.getByTestId('student-form-error')).toContainText('All student fields');

    await page.getByTestId('input-student-id').fill('ST-2024-001');
    await page.getByTestId('input-student-name').fill('Duplicate Student');
    await page.getByTestId('input-student-email').fill('dup@university.edu');
    await page.getByTestId('submit-student-form-btn').click();

    await expect(page.getByTestId('student-form-error')).toBeVisible();
    await expect(page.getByTestId('student-form-error')).toContainText('Duplicate Student IDs are not allowed');
  });

  test('should search students by name, ID, or department', async ({ page }) => {
    const searchInput = page.getByTestId('students-search-input');

    await searchInput.fill('Aarav');
    await expect(page.getByTestId('student-row-ST-2024-001')).toBeVisible();
    await expect(page.getByTestId('students-table').locator('tbody tr')).toHaveCount(1);

    await searchInput.fill('ST-2024-005');
    await expect(page.getByTestId('student-row-ST-2024-005')).toBeVisible();
    await expect(page.getByTestId('students-table').locator('tbody tr')).toHaveCount(1);

    await searchInput.fill('');
    await expect(page.getByTestId('students-table').locator('tbody tr')).toHaveCount(6);
  });

  test('should view and edit existing student details', async ({ page }) => {
    await page.getByTestId('view-student-ST-2024-001').click();
    await expect(page.getByTestId('view-student-modal')).toBeVisible();
    await expect(page.getByTestId('view-student-modal')).toContainText('Aarav Sharma');
    await page.getByTestId('close-view-student-btn').click();
    await expect(page.getByTestId('view-student-modal')).toBeHidden();

    await page.getByTestId('edit-student-ST-2024-001').click();
    await expect(page.getByTestId('student-form-modal')).toBeVisible();
    await page.getByTestId('input-student-name').fill('Aarav R. Sharma');
    await page.getByTestId('input-student-email').fill('aarav.r.sharma@university.edu');
    await page.getByTestId('submit-student-form-btn').click();

    await expect(page.getByTestId('student-form-modal')).toBeHidden();
    await expect(page.getByTestId('student-row-ST-2024-001')).toContainText('Aarav R. Sharma');
    await expect(page.getByTestId('student-row-ST-2024-001')).toContainText('aarav.r.sharma@university.edu');
  });

  test('should delete a student and update student count', async ({ page }) => {
    await expect(page.getByTestId('student-row-ST-2024-006')).toBeVisible();

    await page.getByTestId('delete-student-ST-2024-006').click();
    await expect(page.getByTestId('delete-student-modal')).toBeVisible();
    await page.getByTestId('confirm-delete-student-btn').click();

    await expect(page.getByTestId('delete-student-modal')).toBeHidden();
    await expect(page.getByTestId('student-row-ST-2024-006')).toHaveCount(0);

    await page.getByTestId('nav-dashboard').click();
    await expect(page.getByTestId('stat-total-students-value')).toHaveText('5');
  });
});
