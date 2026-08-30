import { test, expect } from '@playwright/test';

const LANDINGS: [string, string][] = [
  ['Administrator', '/admin'],
  ['Management', '/management'],
  ['Supplier', '/supplier'],
  ['Customer', '/customer'],
  ['Driver', '/driver'],
];

for (const [role, path] of LANDINGS) {
  test(`signing in as ${role} lands on ${path}`, async ({ page }) => {
    await page.goto('/login');
    await page.getByRole('radio', { name: role }).check();
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page).toHaveURL(new RegExp(`${path}$`));
  });
}

test('password field is present and pre-filled', async ({ page }) => {
  await page.goto('/login');
  const pw = page.getByLabel('Password');
  await expect(pw).toHaveAttribute('type', 'password');
  await expect(pw).not.toHaveValue('');
});

test('skip link is the first focusable element', async ({ page }) => {
  await page.goto('/login');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: /skip to main content/i })).toBeFocused();
});

/**
 * The walkthrough's own controls.
 *
 * They matter most on the driver screens, which carry no navigation of their
 * own: before this existed there was no way to leave the cab at all, no role
 * switch, and no sign out. Asserting it on every role is what stops the desk
 * screens and the cab drifting apart.
 */
for (const [role, path] of LANDINGS) {
  test(`${role} can switch role and sign out from the demo drawer`, async ({ page }) => {
    await page.goto('/login');
    await page.getByRole('radio', { name: role }).check();
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page).toHaveURL(new RegExp(`${path}$`));

    const launcher = page.getByRole('button', { name: 'Demo' });
    await expect(launcher).toBeVisible();
    await launcher.click();

    const panel = page.getByRole('group', { name: 'Prototype demonstration controls' });
    await expect(panel).toBeVisible();

    // It says outright that it is not the product.
    await expect(panel).toContainText('Not part of the product');

    // Every role is reachable from every role, and the way out is here too.
    for (const identity of ['Administrator', 'Management', 'Supplier', 'Customer', 'Driver']) {
      await expect(panel.getByRole('button', { name: new RegExp(identity) })).toHaveCount(1);
    }
    await expect(panel.getByRole('button', { name: 'Sign out' })).toBeVisible();

    // Escape closes it and hands focus back, as any disclosure should.
    await page.keyboard.press('Escape');
    await expect(panel).toHaveCount(0);
    await expect(launcher).toBeFocused();
  });
}

test('switching role from the drawer lands on the new role home', async ({ page }) => {
  await page.goto('/login');
  await page.getByRole('radio', { name: 'Driver' }).check();
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/driver$/);

  await page.getByRole('button', { name: 'Demo' }).click();
  await page.getByRole('button', { name: /Management/ }).click();

  await expect(page).toHaveURL(/\/management$/);
  // And the drawer closed itself behind the choice.
  await expect(page.getByRole('group', { name: 'Prototype demonstration controls' })).toHaveCount(0);
});
