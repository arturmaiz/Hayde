import { expect, test } from '@playwright/test';

test('landing page renders without errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (err) => errors.push(err.message));

  await page.goto('/');
  await expect(page).toHaveTitle(/Hayde/);
  await expect(page.locator('#root')).not.toBeEmpty();
  expect(errors).toEqual([]);
});

test('unknown routes show the not-found page', async ({ page }) => {
  await page.goto('/this-route-does-not-exist');
  await expect(page.locator('#root')).not.toBeEmpty();
});
