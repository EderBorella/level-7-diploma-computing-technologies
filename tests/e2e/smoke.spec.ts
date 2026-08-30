import { test, expect } from '@playwright/test';

test('app shell renders with no console errors', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', e => errors.push(e.message));

  // `/` is not a screen. It sends you to the way in.
  await page.goto('/');
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByText('Fast Delivery and Logistics')).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Sign in');
  await expect(page).toHaveTitle(/Fast Delivery and Logistics/);
  expect(errors).toEqual([]);
});

test('design tokens are applied', async ({ page }) => {
  await page.goto('/');
  const touchMin = await page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue('--touch-min').trim()
  );
  expect(touchMin).toBe('3rem');
});
