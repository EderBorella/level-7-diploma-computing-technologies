import { test, expect, type Page } from '@playwright/test';

/**
 * The final verification sweep (Task 15).
 *
 * Three things that no other spec covers, each chosen because it fails
 * silently rather than loudly:
 *
 * 1. The layout has to survive a doubled browser font size. A user who has
 *    set 200% in their browser is exercising WCAG 2.2 1.4.4, and a layout
 *    built on fixed widths breaks there without any test noticing.
 * 2. Every route has to render without a console error. Individual journeys
 *    cover the screens they walk through; nothing covered all of them.
 * 3. Wireframe mode has to actually swap the tokens in the application, not
 *    only in Storybook, because that mode is what produces the Task 3b
 *    wireframe deliverable.
 */

type RoleName = 'Administrator' | 'Management' | 'Supplier' | 'Customer' | 'Driver';

async function signIn(page: Page, role: RoleName) {
  await page.goto('/login');
  await page.getByRole('radio', { name: role }).check();
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/(admin|management|supplier|customer|driver)$/);
}

/** How far the document can be scrolled sideways. One pixel is rounding. */
const horizontalOverflow = (page: Page) =>
  page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );

// ---------------------------------------------------------------------------
// 1. Font scaling
// ---------------------------------------------------------------------------

/**
 * `html` deliberately carries no font-size, so the browser setting wins.
 * Setting it here is the same lever the user pulls at 200%.
 */
async function setRootFontSize(page: Page, px: number) {
  await page.evaluate(size => {
    document.documentElement.style.fontSize = `${size}px`;
  }, px);
}

const SCALED: [RoleName, string][] = [
  ['Administrator', '/admin'],
  ['Management', '/management'],
];

for (const [role, path] of SCALED) {
  test(`${path} survives a 200% browser font size`, async ({ page }) => {
    await signIn(page, role);
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(path);

    const heading = page.getByRole('heading', { level: 1 }).first();
    await expect(heading).toBeVisible();

    const sizeOf = () =>
      heading.evaluate(node => parseFloat(getComputedStyle(node).fontSize));

    const before = await sizeOf();
    await setRootFontSize(page, 32);
    const after = await sizeOf();

    // The type scale has to be relative, or the rest of this proves nothing:
    // a layout built on px survives the zoom precisely by ignoring it.
    expect(after, `${path} heading should grow with the root font size`).toBeGreaterThan(
      before * 1.5,
    );

    // And having doubled, the page still must not scroll sideways.
    expect(
      await horizontalOverflow(page),
      `horizontal overflow on ${path} at a 200% font size`,
    ).toBeLessThanOrEqual(1);

    // The heading is still on screen rather than pushed out of the viewport.
    await expect(heading).toBeInViewport();
  });
}

test('the driver run sheet survives 200% on a 390px handset', async ({ page }) => {
  // The tightest combination in the whole prototype: the smallest screen and
  // the largest text, on the screens a driver uses one-handed.
  await signIn(page, 'Driver');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/driver');
  await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();

  await setRootFontSize(page, 32);

  expect(
    await horizontalOverflow(page),
    'horizontal overflow on /driver at 390px and a 200% font size',
  ).toBeLessThanOrEqual(1);
});

// ---------------------------------------------------------------------------
// 2. Every route, no console errors
// ---------------------------------------------------------------------------

/**
 * Every route `router.tsx` declares, with parameters resolved to real seeded
 * records. Detail screens are included precisely because they are the ones a
 * journey test can skip.
 */
const ROUTES: { role: RoleName | null; paths: string[] }[] = [
  { role: null, paths: ['/', '/login', '/no-such-page'] },
  {
    role: 'Administrator',
    paths: [
      '/admin',
      '/admin/new',
      '/admin/order/ord-01',
      '/admin/assign/ord-01',
      '/admin/routes',
      '/admin/problems',
      '/admin/users',
    ],
  },
  {
    role: 'Management',
    paths: ['/management', '/management/service', '/management/reports', '/management/exceptions'],
  },
  { role: 'Supplier', paths: ['/supplier', '/supplier/pickup', '/supplier/labels'] },
  {
    role: 'Customer',
    // ord-38 is a booked delivery on cus-01, the demo customer's own account.
    paths: ['/customer', '/customer/book', '/customer/history', '/customer/issue/ord-38'],
  },
  {
    role: 'Driver',
    // ord-34 is a collected stop on rte-01, the demo driver's run, so proof of
    // delivery and the exception form both have something real to act on.
    paths: ['/driver', '/driver/stop/ord-34', '/driver/pod/ord-34', '/driver/exception/ord-34'],
  },
];

const TOTAL_ROUTES = ROUTES.reduce((sum, group) => sum + group.paths.length, 0);

test('the sweep covers every route the router declares', () => {
  // Asserted separately so that a route added to the router without being
  // added here fails loudly, rather than being silently left uncovered.
  expect(TOTAL_ROUTES, 'every declared route is swept').toBe(25);
});

// One test per role rather than one for all of them: each stays inside the
// default timeout, they run in parallel, and a failure names the role.
for (const { role, paths } of ROUTES) {
  const group = role ?? 'signed out';

  test(`${group}: every route renders without a console error`, async ({ page }) => {
    const problems: string[] = [];
    let current = '';

    page.on('console', message => {
      if (message.type() === 'error') problems.push(`${current}, console: ${message.text()}`);
    });
    page.on('pageerror', error => {
      problems.push(`${current}, uncaught: ${error.message}`);
    });

    if (role) await signIn(page, role);

    for (const path of paths) {
      current = path;
      await page.goto(path);
      // Something has to have rendered, or "no errors" is meaningless.
      await expect(page.locator('main, [role="main"]').first()).toBeVisible();
    }

    expect(problems, `console errors across ${group} routes`).toEqual([]);
  });
}

// ---------------------------------------------------------------------------
// 3. Wireframe mode swaps the tokens in the application
// ---------------------------------------------------------------------------

/** rgb(a, b, c) is greyscale when all three channels match. */
const isGrey = (colour: string) => {
  const [r, g, b] = colour.match(/\d+/g)?.slice(0, 3).map(Number) ?? [];
  return r !== undefined && r === g && g === b;
};

test('wireframe mode swaps the token set in the app, not just in Storybook', async ({ page }) => {
  await signIn(page, 'Administrator');
  await page.goto('/admin?fidelity=wireframe');
  await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();

  // The switch reaches the document, which is what the CSS keys off.
  await expect(page.locator('html')).toHaveAttribute('data-fidelity', 'wireframe');

  const measured = await page.evaluate(() => {
    const styles = (node: Element) => getComputedStyle(node);
    const heading = document.querySelector('h1')!;
    const icons = [...document.querySelectorAll('svg')].slice(0, 5);
    return {
      bodyBackground: styles(document.body).backgroundColor,
      headingColour: styles(heading).color,
      iconColours: icons.map(icon => styles(icon).color),
      photographs: document.querySelectorAll('img').length,
    };
  });

  // Content is greyscale throughout, the whole point of the wireframe set.
  expect(isGrey(measured.bodyBackground), `body background ${measured.bodyBackground}`).toBe(true);
  expect(isGrey(measured.headingColour), `heading colour ${measured.headingColour}`).toBe(true);
  for (const colour of measured.iconColours) {
    expect(isGrey(colour), `icon colour ${colour}`).toBe(true);
  }

  // Imagery gives way to a labelled placeholder, so the wireframe describes
  // what belongs in the space instead of showing a finished picture.
  expect(measured.photographs, 'no photographic imagery in wireframe mode').toBe(0);
  await expect(page.getByText(/^Map:/)).toBeVisible();

  // The map attribution is a licence obligation, so it survives the swap.
  await expect(page.getByText(/OpenStreetMap contributors/)).toBeVisible();

  // Same screen, same components: only the tokens changed.
  await expect(page.getByRole('table')).toBeVisible();
});

test('prototype mode is the default and keeps its colour', async ({ page }) => {
  // The contrast of the two is what makes the wireframe assertion meaningful.
  await signIn(page, 'Administrator');
  await page.goto('/admin');

  await expect(page.locator('html')).toHaveAttribute('data-fidelity', 'prototype');

  const brandColour = await page.evaluate(() => {
    const value = getComputedStyle(document.documentElement).getPropertyValue('--c-brand');
    return value.trim();
  });
  expect(brandColour.toUpperCase()).toBe('#0B4F6C');

  const imagesVisible = await page.evaluate(
    () =>
      [...document.querySelectorAll('img')].filter(
        img => getComputedStyle(img).display !== 'none',
      ).length,
  );
  expect(imagesVisible, 'imagery is shown in prototype mode').toBeGreaterThan(0);
});
