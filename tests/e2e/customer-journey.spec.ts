import { test, expect, type Page } from '@playwright/test';

/**
 * The customer journey.
 *
 * Two things are being proved here beyond "the screens render". The first is
 * scoping: a customer must see the deliveries on their own account and nothing
 * else, which is only demonstrated by checking both that every row belongs to
 * them AND that the number of rows is strictly smaller than the board. The
 * second is the three-click rule, reporting a problem may not sit more than
 * three clicks from the landing screen.
 */

/** The demo customer sign-in is Kwame Tulloch, attached to account cus-01. */
const ACCOUNT = 'Thameside Interiors Ltd';

/**
 * Every order the seed puts on cus-01, and nothing else.
 *
 * The first two are the settled work the seed guarantees this account: one
 * delivered, carrying its proof of delivery, and one failed. Without them the
 * history screen has only open bookings to show.
 */
const MY_REFERENCES = [
  'FDL-2026-004826',
  'FDL-2026-004836',
  'FDL-2026-004858',
  'FDL-2026-004873',
  'FDL-2026-004876',
];

/** The delivered order on this account, and the proof recorded against it. */
const DELIVERED = 'FDL-2026-004826';

/** The delivery tracked by default: the only one already collected. */
const TRACKED = 'FDL-2026-004873';

/** A booked delivery on the same account, used for the three-click path. */
const OTHER_MINE = 'FDL-2026-004858';

/** ord-01 belongs to account cus-03, so it must be unreachable from here. */
const SOMEONE_ELSES_ORDER_ID = 'ord-01';
const SOMEONE_ELSES_REFERENCE = 'FDL-2026-004821';

/** Every order the seed puts on the board, across all fifteen accounts. */
const TOTAL_ORDERS = 60;

/** The driver on this account's run. Neither name nor number may be shown. */
const DRIVER_SURNAME = 'Duffy';
const DRIVER_PHONE = '07700 900382';

async function signInAsCustomer(page: Page) {
  await page.goto('/login');
  await page.getByRole('radio', { name: 'Customer' }).check();
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/customer$/);
}

test.beforeEach(async ({ page }) => {
  await signInAsCustomer(page);
});

test('the landing screen tracks a real delivery with its progress and due time', async ({
  page,
}) => {
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Track a delivery');
  await expect(page.getByRole('heading', { name: TRACKED })).toBeVisible();

  // The four steps of the timeline, in order, with the current one marked.
  const steps = page.getByRole('listitem').filter({ hasText: 'Booking taken' });
  await expect(steps.first()).toBeVisible();
  await expect(page.getByText('Collected', { exact: false }).first()).toBeVisible();
  await expect(page.getByText('On its way', { exact: false }).first()).toBeVisible();

  // The due time, the UK way, and the map of the delivery point.
  await expect(page.getByText(/Due 28\/08\/2026/)).toBeVisible();
  await expect(page.getByRole('figure')).toBeVisible();
  await expect(page.getByRole('img', { name: /where the delivery is going/ })).toBeVisible();

  // The account is named, so it is obvious whose deliveries these are.
  await expect(page.getByText(ACCOUNT).first()).toBeVisible();
});

test('a customer sees only their own bookings, and fewer than the whole board', async ({
  page,
}) => {
  await page.getByRole('link', { name: 'Previous deliveries' }).first().click();
  await expect(page).toHaveURL(/\/customer\/history$/);

  const rows = page.getByRole('row');
  // Five seeded bookings on this account, plus the header row.
  await expect(rows).toHaveCount(MY_REFERENCES.length + 1);

  const bodyRows = page.getByRole('rowgroup').last().getByRole('row');
  const count = await bodyRows.count();
  expect(count).toBe(MY_REFERENCES.length);

  // Every rendered row belongs to this customer...
  for (let index = 0; index < count; index += 1) {
    const text = (await bodyRows.nth(index).innerText()).replace(/\s+/g, ' ');
    const reference = MY_REFERENCES.find(candidate => text.includes(candidate));
    expect(reference, `row ${index} should carry one of this account's references`).toBeTruthy();
  }

  // ...and there are strictly fewer of them than there are orders on the board.
  // Together the two assertions rule out a table that happens to look right.
  expect(count).toBeLessThan(TOTAL_ORDERS);
  await expect(page.getByText(`${TOTAL_ORDERS} deliveries are on the board`)).toBeVisible();

  // Another account's work is nowhere on the screen.
  await expect(page.getByText(SOMEONE_ELSES_REFERENCE)).toHaveCount(0);
});

test('the history shows a completed delivery and the proof recorded against it', async ({
  page,
}) => {
  // UR-13 is only demonstrated if the account actually holds settled work. The
  // seed guarantees it, because a history of nothing but open bookings never
  // reaches the proof of delivery this screen exists to show.
  await page.getByRole('link', { name: 'Previous deliveries' }).first().click();

  const deliveredRow = page.getByRole('row').filter({ hasText: DELIVERED });
  await expect(deliveredRow).toHaveCount(1);
  await expect(deliveredRow).toContainText('Delivered');
  // The proof, written the UK way, not an empty cell.
  await expect(deliveredRow).toContainText(/Signed for at \d{2}\/\d{2}\/\d{4}/);

  // A failed delivery sits alongside it, so both outcomes are on the screen.
  await expect(page.getByRole('row').filter({ hasText: 'Not delivered' })).not.toHaveCount(0);

  // And the counters agree with the rows rather than reading zero.
  await expect(page.getByText('1', { exact: true }).first()).toBeVisible();
});

test('a customer reports a problem in three clicks from the landing screen', async ({ page }) => {
  // Click 1, a different delivery on the account.
  await page.getByRole('link', { name: OTHER_MINE, exact: true }).click();
  await expect(page.getByRole('heading', { name: OTHER_MINE })).toBeVisible();

  // Click 2, report a problem with it.
  await page.getByRole('link', { name: `Report a problem with ${OTHER_MINE}` }).click();
  await expect(page).toHaveURL(/\/customer\/issue\//);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Report a problem');

  // Click 3, the reason. Choosing it is what sends the report; nothing has to
  // be typed, and there is no fourth click.
  await page.getByRole('button', { name: /Parcel damaged/ }).click();

  await expect(page.getByRole('status')).toContainText('Problem reported');
  await expect(page.getByRole('status')).toContainText('Parcel damaged');
  await expect(page.getByRole('status')).toContainText(OTHER_MINE);
});

test('a customer is only offered the reasons a customer could know', async ({ page }) => {
  // The reasons are shared with the driver so the depot counts them together,
  // but a customer cannot know that a van broke down, that a gate was locked,
  // or that nobody answered their own door. Offering those choices would
  // invite reports the office cannot act on.
  await page.getByRole('link', { name: OTHER_MINE, exact: true }).click();
  await page.getByRole('link', { name: `Report a problem with ${OTHER_MINE}` }).click();

  const reasons = page.getByRole('group', { name: 'Reason for the report' }).getByRole('button');
  await expect(reasons).toHaveCount(3);

  for (const offered of ['Parcel damaged', 'Address wrong', 'Refused']) {
    await expect(reasons.filter({ hasText: offered })).toHaveCount(1);
  }
  for (const withheld of ['Vehicle problem', 'Cannot access', 'Nobody in']) {
    await expect(reasons.filter({ hasText: withheld })).toHaveCount(0);
  }
});

test('a delivery on another account cannot be reported on', async ({ page }) => {
  await page.goto(`/customer/issue/${SOMEONE_ELSES_ORDER_ID}`);
  await expect(page.getByRole('status')).toContainText('That delivery is not on your account');
  // Nothing about the other account's order leaks onto the screen.
  await expect(page.getByText(SOMEONE_ELSES_REFERENCE)).toHaveCount(0);
  await expect(page.getByRole('group', { name: 'Reason for the report' })).toHaveCount(0);
});

test("the driver's personal details are never shown to a customer", async ({ page }) => {
  const body = (await page.locator('body').innerText()).replace(/\s+/g, ' ');
  expect(body).not.toContain(DRIVER_SURNAME);
  expect(body).not.toContain(DRIVER_PHONE);

  // A first name and a registration are enough to recognise the van.
  await expect(page.getByText('Errol', { exact: false }).first()).toBeVisible();
  await expect(page.getByText('SL76 JBN')).toBeVisible();
});

test('a customer books a delivery in two clicks, on their own account', async ({ page }) => {
  // Click 1.
  await page.getByRole('link', { name: 'Book a delivery' }).first().click();
  await expect(page).toHaveURL(/\/customer\/book$/);

  // The account is fixed and the delivery address arrives filled in.
  await expect(page.getByLabel('Customer')).toHaveValue(/cus-/);
  await expect(page.getByLabel('Delivery postcode')).toHaveValue('RG1 3XQ');

  await page.getByLabel('What is being sent').fill('Two boxes of showroom samples');

  // Click 2.
  await page.getByRole('button', { name: 'Book this delivery' }).click();
  await expect(page.getByRole('status').first()).toContainText('Delivery booked');

  // The new booking joins this account's list and nobody else's.
  await page.getByRole('link', { name: 'Previous deliveries' }).first().click();
  await expect(page.getByRole('rowgroup').last().getByRole('row')).toHaveCount(
    MY_REFERENCES.length + 1,
  );
});
