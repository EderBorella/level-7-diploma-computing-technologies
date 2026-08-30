import { test, expect, type Page } from '@playwright/test';

/**
 * The page itself must never scroll sideways.
 *
 * Wide content (a table of sixty orders, a chart) is allowed to scroll
 * inside its own container, and does. What is not allowed is the document
 * growing wider than the window, which on a handset leaves half the screen
 * reachable only by dragging and is how a layout stops being responsive.
 *
 * The widths are the three the prototype is actually looked at: a desk
 * monitor, a narrow laptop window, and the 390px handset the driver screens
 * are drawn for.
 */

type RoleName = 'Administrator' | 'Management' | 'Supplier' | 'Customer' | 'Driver';

const WIDTHS = [1280, 830, 390];

/** Every role's landing screen, and the widest thing it draws. */
const SCREENS: [RoleName, string, string][] = [
  ['Administrator', '/admin', 'a table of every order on the books'],
  ['Management', '/management', 'two charts and a figure row'],
  ['Supplier', '/supplier', 'a table of consignments'],
  ['Customer', '/customer', 'a tracking timeline and a map'],
  ['Driver', '/driver', 'the run sheet in the cab'],
];

async function signIn(page: Page, role: RoleName) {
  await page.goto('/login');
  await page.getByRole('radio', { name: role }).check();
  await page.getByRole('button', { name: 'Sign in' }).click();
}

/** How far the document can be scrolled sideways. One pixel is rounding. */
async function horizontalOverflow(page: Page): Promise<number> {
  return page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
}

for (const [role, path, what] of SCREENS) {
  test(`${path} does not scroll sideways at any width (${what})`, async ({ page }) => {
    await signIn(page, role);

    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();

      expect
        .soft(await horizontalOverflow(page), `horizontal overflow on ${path} at ${width}px`)
        .toBeLessThanOrEqual(1);
    }
  });
}

/**
 * The administrator board is where this was first seen: the order table is
 * wider than a narrow window, and the off-screen text inside it was escaping
 * the container that is supposed to scroll it. Proving the table still
 * scrolls in its own right is what stops the fix being "hide the overflow".
 */
test('the wide order table scrolls inside its own container, not the page', async ({ page }) => {
  await signIn(page, 'Administrator');
  await page.setViewportSize({ width: 830, height: 844 });
  await page.goto('/admin');
  await expect(page.getByRole('table')).toBeVisible();

  expect(await horizontalOverflow(page)).toBeLessThanOrEqual(1);

  // The page will not move sideways even when asked.
  await page.evaluate(() => window.scrollTo(9999, 0));
  expect(await page.evaluate(() => Math.round(window.scrollX))).toBeLessThanOrEqual(1);

  // The container around the table is still the thing that scrolls.
  const scrollable = await page.evaluate(() => {
    const table = document.querySelector('table');
    for (let node = table?.parentElement; node; node = node.parentElement) {
      if (node.scrollWidth > node.clientWidth + 1) return true;
      if (getComputedStyle(node).overflowX === 'auto') return true;
    }
    return false;
  });
  expect(scrollable, 'the table sits in a container that can scroll').toBe(true);
});
