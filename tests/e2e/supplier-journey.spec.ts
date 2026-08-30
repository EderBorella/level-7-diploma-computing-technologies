import { test, expect, type Page } from '@playwright/test';
import { buildSeed } from '../../src/data/seed';

/**
 * The supplier journey.
 *
 * The point of this role is data scoping, so that is what is held to account
 * here. The expectations are read from the seed rather than written down, and
 * scoping is proved two ways at once: every consignment on screen belongs to
 * the signed-in supplier, and strictly fewer are shown than exist across all
 * suppliers. Either check alone would pass against a broken screen, the first
 * against an empty table, the second against an arbitrary subset, so both
 * have to hold together.
 *
 * The three-click rule is checked too: arranging a collection must be no more
 * than two clicks from the landing screen.
 */

const seed = buildSeed();

/** The supplier contact the login screen signs in as. */
const demoUser = seed.users.find(user => user.role === 'supplier' && user.isDemoLogin)!;
const supplier = seed.suppliers.find(record => record.id === demoUser.linkedId)!;

const ownOrders = seed.orders.filter(order => order.supplierId === supplier.id);
const ownReferences = new Set(ownOrders.map(order => order.reference));
/** Every consignment on the system that belongs to some supplier. */
const allSupplierOrders = seed.orders.filter(order => order.supplierId);
const ownParcels = ownOrders.reduce((total, order) => total + order.parcels.length, 0);

async function signInAsSupplier(page: Page) {
  await page.goto('/login');
  await page.getByRole('radio', { name: 'Supplier' }).check();
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/supplier$/);
}

/** The consignment reference in every body row of the table, in view order. */
async function referencesOnScreen(page: Page): Promise<string[]> {
  const table = page.getByRole('table');
  await expect(table).toBeVisible();
  return table.evaluate(node =>
    Array.from(node.querySelectorAll('tbody tr')).map(
      row => row.querySelector('th')?.textContent?.trim() ?? '',
    ),
  );
}

test.beforeEach(async ({ page }) => {
  await signInAsSupplier(page);
});

test('the supplier sees their own consignments, and only their own', async ({ page }) => {
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Consignments');

  // The seed has to give this supplier something, or "sees only their own"
  // would pass trivially against an empty screen.
  expect(ownOrders.length).toBeGreaterThan(0);

  const references = await referencesOnScreen(page);
  expect(references.length).toBe(ownOrders.length);

  // Every row belongs to the signed-in supplier.
  for (const reference of references) {
    expect(ownReferences.has(reference)).toBe(true);
  }

  // And strictly fewer are shown than exist across all suppliers, so the
  // scoping is real rather than the screen happening to list everything.
  expect(references.length).toBeLessThan(allSupplierOrders.length);
  expect(references.length).toBeLessThan(seed.orders.length);

  // No other supplier is named anywhere on the screen.
  const body = await page.locator('main').innerText();
  for (const other of seed.suppliers.filter(record => record.id !== supplier.id)) {
    expect(body).not.toContain(other.name);
    expect(body).not.toContain(other.account);
  }
  expect(body).toContain(supplier.name);
  expect(body).toContain(supplier.account);
});

test('filtering narrows the list but never widens it beyond the account', async ({ page }) => {
  await page.getByLabel('Filter by status').selectOption('delivered');

  const delivered = await referencesOnScreen(page);
  expect(delivered.length).toBeGreaterThan(0);
  expect(delivered.length).toBeLessThan(ownOrders.length);
  for (const reference of delivered) {
    expect(ownReferences.has(reference)).toBe(true);
  }

  // Searching for another supplier's consignment finds nothing, because it was
  // never in the list to be found.
  await page.getByLabel('Filter by status').selectOption('all');
  const foreign = seed.orders.find(
    order => order.supplierId && order.supplierId !== supplier.id,
  )!;
  await page.getByRole('searchbox', { name: 'Search your consignments' }).fill(foreign.reference);
  await page.getByRole('button', { name: 'Search' }).click();
  await expect(page.getByText('No consignments match those filters')).toBeVisible();
});

test('a collection is arranged in two clicks from the landing screen', async ({ page }) => {
  // 1, into the collection request.
  await page.getByRole('link', { name: 'Arrange a collection' }).first().click();
  await expect(page).toHaveURL(/\/supplier\/pickup$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Arrange a collection');

  // The account's own address is shown rather than asked for.
  await expect(page.getByText(supplier.account).first()).toBeVisible();
  await expect(page.getByText(supplier.address.postcode).first()).toBeVisible();

  await page.getByLabel('Number of consignments').fill('3');
  await page.getByLabel('What is being collected').fill('Palletised cartons, shrink wrapped');

  // 2, submit.
  await page.getByRole('button', { name: 'Submit pickup request' }).click();

  await expect(page.getByText(/Collection requested, FDL-2026-/)).toBeVisible();

  // The new consignment lands on the supplier's own list, still scoped.
  await page.getByRole('link', { name: 'Back to your consignments' }).click();
  await expect(page).toHaveURL(/\/supplier$/);

  const references = await referencesOnScreen(page);
  expect(references.length).toBe(ownOrders.length + 1);
  expect(references.length).toBeLessThan(allSupplierOrders.length);
  for (const reference of references) {
    expect(ownReferences.has(reference) || /^FDL-2026-\d{6}$/.test(reference)).toBe(true);
  }
});

test('labels show one unique reference per parcel, for this account only', async ({ page }) => {
  await page.getByRole('link', { name: 'Print labels' }).click();
  await expect(page).toHaveURL(/\/supplier\/labels$/);

  const headings = page.getByRole('heading', { level: 3 });
  await expect(headings).toHaveCount(ownParcels);

  const printed = await headings.allTextContents();
  expect(new Set(printed).size).toBe(ownParcels);

  const ownParcelReferences = new Set(
    ownOrders.flatMap(order => order.parcels.map(parcel => parcel.reference)),
  );
  for (const reference of printed) {
    expect(ownParcelReferences.has(reference)).toBe(true);
  }

  // Narrowing to one consignment prints only that consignment's parcels.
  const one = ownOrders[0];
  await page.getByLabel('Consignment', { exact: true }).selectOption(one.id);
  await expect(page.getByRole('heading', { level: 3 })).toHaveCount(one.parcels.length);
});

test('the labels screen says plainly that downloading does nothing', async ({ page }) => {
  let downloaded = false;
  page.on('download', () => {
    downloaded = true;
  });

  await page.getByRole('link', { name: 'Labels', exact: true }).click();
  await expect(
    page.getByText('Prototype control: downloading does nothing'),
  ).toBeVisible();

  await page.getByRole('button', { name: /Download labels/ }).click();
  await expect(page.getByText('No file was produced')).toBeVisible();
  await expect(page.getByText(/would produce \d+ labels as a PDF/)).toBeVisible();

  expect(downloaded).toBe(false);
});
