import { test, expect, type Page } from '@playwright/test';

/**
 * Role-based access control (SR-18).
 *
 * The prototype has to demonstrate that a signed-in user reaches only the
 * screens their role is allowed. Signing in is genuine here: the guard is
 * exercised by typing another role's address into the bar, which is the way
 * anyone would actually try it.
 */

type RoleName = 'Administrator' | 'Management' | 'Supplier' | 'Customer' | 'Driver';

const LANDING: Record<RoleName, string> = {
  Administrator: '/admin',
  Management: '/management',
  Supplier: '/supplier',
  Customer: '/customer',
  Driver: '/driver',
};

async function signIn(page: Page, role: RoleName) {
  await page.goto('/login');
  await page.getByRole('radio', { name: role }).check();
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(new RegExp(`${LANDING[role]}$`));
}

/** Each row: signed-in role, the address they try, and what they must be shown. */
const ATTEMPTS: [RoleName, string, string][] = [
  ['Customer', '/admin/users', '/customer'],
  ['Supplier', '/management', '/supplier'],
  ['Driver', '/admin/routes', '/driver'],
  ['Administrator', '/customer/history', '/admin'],
  ['Management', '/supplier/labels', '/management'],
];

for (const [role, attempted, expected] of ATTEMPTS) {
  test(`${role} asking for ${attempted} is returned to ${expected}`, async ({ page }) => {
    await signIn(page, role);

    await page.goto(attempted);

    await expect(page).toHaveURL(new RegExp(`${expected}$`));
  });
}

test('a signed-in user still reaches their own screens', async ({ page }) => {
  await signIn(page, 'Administrator');

  await page.goto('/admin/users');

  await expect(page).toHaveURL(/\/admin\/users$/);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

test('the wrong role never sees the screen it asked for', async ({ page }) => {
  await signIn(page, 'Customer');

  await page.goto('/admin/users');

  await expect(page).toHaveURL(/\/customer$/);
  // The administrator navigation must not have rendered on the way past.
  await expect(page.getByRole('link', { name: 'Users' })).toHaveCount(0);
});

test('nobody signed in is sent to the login screen', async ({ page }) => {
  await page.goto('/admin/users');

  await expect(page).toHaveURL(/\/login$/);
});
