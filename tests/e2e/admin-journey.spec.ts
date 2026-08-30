import { test, expect, type Page } from '@playwright/test';

/**
 * The administrator journey.
 *
 * Every test here counts clicks, because the three-click rule is a requirement
 * of the prototype rather than a nicety: no primary administrator task may sit
 * more than three clicks from the board.
 */

/** A booked order from the seed. Booked work deliberately has no driver. */
const UNASSIGNED_REFERENCE = 'FDL-2026-004822';

async function signInAsAdministrator(page: Page) {
  await page.goto('/login');
  await page.getByRole('radio', { name: 'Administrator' }).check();
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/admin$/);
}

test.beforeEach(async ({ page }) => {
  await signInAsAdministrator(page);
});

test('the board shows real deliveries with their status and driver', async ({ page }) => {
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Active deliveries');
  await expect(page.getByRole('table')).toBeVisible();
  await expect(page.getByRole('link', { name: UNASSIGNED_REFERENCE, exact: true })).toBeVisible();
  // 60 seeded orders plus the header row.
  await expect(page.getByRole('row')).toHaveCount(61);
});

test('admin creates a booking in two clicks', async ({ page }) => {
  // Click 1.
  await page.getByRole('link', { name: 'New booking' }).click();
  await expect(page).toHaveURL(/\/admin\/new$/);

  await page.getByLabel('Customer').selectOption({ index: 1 });

  // Click 2.
  await page.getByRole('button', { name: 'Create booking' }).click();
  await expect(page.getByRole('status')).toContainText('Booking created');
});

test('admin amends a delivery address in three clicks', async ({ page }) => {
  const row = page.getByRole('row', { name: new RegExp(UNASSIGNED_REFERENCE) });

  // Click 1, into the booking.
  await row.getByRole('link', { name: UNASSIGNED_REFERENCE, exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toContainText(UNASSIGNED_REFERENCE);

  // Click 2, swap the read view for the form.
  await page.getByRole('button', { name: 'Amend' }).click();

  const line1 = page.getByLabel('Delivery street address');
  await line1.fill('221B Baker Street');

  // Click 3, save.
  await page.getByRole('button', { name: 'Save changes' }).click();

  await expect(page.getByRole('status')).toContainText('Booking amended');
  await expect(page.getByText('221B Baker Street')).toBeVisible();
});

test('admin assigns a driver in three clicks or fewer', async ({ page }) => {
  const row = page.getByRole('row', { name: new RegExp(UNASSIGNED_REFERENCE) });
  await expect(row).toContainText('Not yet assigned');

  // Click 1, the row action.
  await row.getByRole('link', { name: new RegExp(`Assign driver for ${UNASSIGNED_REFERENCE}`) }).click();
  await expect(page).toHaveURL(/\/admin\/assign\//);

  // Hours worked today are on every row, against the daily driving limit.
  await expect(page.getByText('hours worked today').first()).toBeVisible();

  // Click 2, pick a driver.
  await page.getByRole('button', { name: /^Assign / }).first().click();

  await expect(page.getByRole('status')).toContainText('Driver assigned');
});

test('admin deactivates a user in three clicks', async ({ page }) => {
  // Click 1, the Users section.
  await page.getByRole('link', { name: 'Users' }).click();
  await expect(page).toHaveURL(/\/admin\/users$/);

  const row = page.getByRole('row', { name: /Tomasz Brennan/ });

  // Click 2, the row action.
  await row.getByRole('button', { name: /^Deactivate/ }).click();

  // Click 3, confirm, because switching an account off should not happen by
  // a stray click.
  await page.getByRole('button', { name: 'Deactivate the account' }).click();

  await expect(page.getByRole('status')).toContainText('Account deactivated');
  await expect(row).toContainText('Deactivated');
});

test('reordering a run keeps focus on a real, enabled control', async ({ page }) => {
  await page.getByRole('link', { name: 'Routes' }).click();
  await expect(page).toHaveURL(/\/admin\/routes$/);

  const moveUp = page.getByRole('button', { name: /^Move up/ });
  const moveDown = page.getByRole('button', { name: /^Move down/ });
  await expect(moveUp.first()).toBeDisabled();

  // Moving the second stop to the top disables the button that was just
  // pressed. Focus must land on the sibling control, never on `body`.
  await moveUp.nth(1).click();

  const afterUp = await page.evaluate(() => {
    const element = document.activeElement as HTMLButtonElement | null;
    return {
      tag: element?.tagName ?? null,
      disabled: element?.disabled ?? null,
      text: element?.textContent ?? '',
    };
  });
  expect(afterUp.tag).toBe('BUTTON');
  expect(afterUp.disabled).toBe(false);
  expect(afterUp.text).toContain('Move down');

  // The same thing happens at the bottom of the list with Move down.
  const count = await moveDown.count();
  await moveDown.nth(count - 2).click();

  const afterDown = await page.evaluate(() => {
    const element = document.activeElement as HTMLButtonElement | null;
    return {
      tag: element?.tagName ?? null,
      disabled: element?.disabled ?? null,
      text: element?.textContent ?? '',
    };
  });
  expect(afterDown.tag).toBe('BUTTON');
  expect(afterDown.disabled).toBe(false);
  expect(afterDown.text).toContain('Move up');
});

test('nothing on the routes screen has to be dragged', async ({ page }) => {
  await page.goto('/admin/routes');
  await expect(page.getByRole('button', { name: /^Move up/ }).first()).toBeVisible();
  await expect(page.locator('[draggable="true"]')).toHaveCount(0);
});

/**
 * What the administrator can see about a delivery that has already happened
 * (UR-10 / SR-10, UR-17 / SR-16).
 *
 * Both were reaching the store and neither was reaching this role: proof of
 * delivery went to the customer, and a driver's exception went to management.
 * The office could see that a delivery had failed without ever seeing why.
 */
test('an administrator sees the proof recorded against a delivery', async ({ page }) => {
  await signInAsAdministrator(page);
  await page.goto('/admin/order/ord-06');

  await expect(page.getByRole('heading', { name: 'Proof of delivery' })).toBeVisible();

  // Term and value are a description list pair, so they are separate elements.
  await expect(page.getByText('Taken by')).toBeVisible();
  await expect(page.getByText('Signed for at')).toBeVisible();
  await expect(page.getByText(/\d{2}\/\d{2}\/\d{4}, \d{2}:\d{2}/).first()).toBeVisible();
});

test('an administrator sees why a delivery failed, and can open it', async ({ page }) => {
  await signInAsAdministrator(page);
  await page.goto('/admin/problems');

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Problems reported');

  const rows = page.getByRole('rowgroup').last().getByRole('row');
  await expect(rows.first()).toBeVisible();

  // Every row names the delivery, what went wrong, and who said so.
  const first = (await rows.first().innerText()).replace(/\s+/g, ' ');
  expect(first).toMatch(/FDL-2026-\d{6}/);
  expect(first).toMatch(/driver|customer|supplier/);

  // And the reference is the way into the booking it happened to.
  await rows.first().getByRole('link').first().click();
  await expect(page).toHaveURL(/\/admin\/order\//);
  await expect(page.getByRole('heading', { name: /Problem/ })).toBeVisible();
});
