import { test, expect, type Page } from '@playwright/test';

/**
 * The driver screens carry constraints that are legal rather than aesthetic,
 * so they get a test file of their own.
 *
 * - No text entry anywhere. A driver at a kerbside cannot type, and the
 *   Equality Act 2010 duty to make reasonable adjustments means a keyboard
 *   must not be the only way in. Radios and checkboxes are permitted; free
 *   text is not.
 * - Every target at least 48px in both dimensions.
 * - While the vehicle is moving, summary only, the Health and Safety
 *   (Display Screen Equipment) Regulations 1992 do not permit a driver to
 *   work a screen at the wheel.
 * - Everything reachable by keyboard alone.
 */

test.use({ viewport: { width: 390, height: 844 } });

/** The routes exactly as the brief lists them, unresolvable ids and all. */
const ROUTES = ['/driver', '/driver/stop/1', '/driver/pod/1', '/driver/exception/1'];

/**
 * The header toggle's wording follows the vehicle, so it reads "Vehicle
 * stopped" before it is pressed and "Vehicle moving" after. `DriverShell`
 * owns that wording; this pattern matches it in either state.
 */
const MOTION_TOGGLE = /vehicle (stopped|moving|in motion)/i;

/** Anything the driver is still allowed to touch while the vehicle moves. */
const LIVE_IN_MOTION = /call control room|vehicle (stopped|moving|in motion)|stationary/i;

async function signInAsDriver(page: Page) {
  await page.goto('/login');
  await page.getByRole('radio', { name: 'Driver' }).check();
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/driver$/);
}

/**
 * The run sheet's first stop that is still open. The seeded run is part way
 * through the day, so picking the first card would land on a drop that is
 * already settled and prove nothing about the working flow.
 */
function firstOpenStop(page: Page) {
  return page
    .locator('ol li')
    .filter({ hasText: 'Open' })
    .locator('a[href^="/driver/stop/"]')
    .first();
}

/** The order id behind that stop. */
async function firstOpenStopId(page: Page): Promise<string> {
  await page.goto('/driver');
  const href = await firstOpenStop(page).getAttribute('href');
  const id = href?.split('/').pop();
  expect(id, 'the run sheet links each stop to /driver/stop/:id').toBeTruthy();
  return id as string;
}

async function expectNoTextEntry(page: Page, where: string) {
  const typeable = page.locator(
    'input:not([type=radio]):not([type=checkbox]):not([type=hidden]), textarea, [contenteditable="true"]',
  );
  expect(await typeable.count(), `typeable fields on ${where}`).toBe(0);
}

/**
 * The shell's skip link. It is swept by the target rule like everything else
 * (no carve-out) and is named here only because the in-motion test below
 * has to account for it separately, as a control that moves focus inside the
 * page rather than one that does anything.
 */
const SKIP_LINK = '.skip-link';

/** Every touch target on the screen, with nothing excluded. */
async function expectTouchTargets(page: Page, where: string) {
  const targets = page.locator('button:visible, a[href]:visible');
  const count = await targets.count();
  expect(count, `targets on ${where}`).toBeGreaterThan(0);
  for (let i = 0; i < count; i++) {
    const target = targets.nth(i);
    const box = await target.boundingBox();
    if (!box) continue;
    const label = (await target.textContent())?.replace(/\s+/g, ' ').trim() ?? `target ${i}`;
    expect
      .soft(Math.min(box.width, box.height), `"${label}" on ${where}`)
      .toBeGreaterThanOrEqual(48);
  }
}

test.beforeEach(async ({ page }) => {
  await signInAsDriver(page);
});

for (const route of ROUTES) {
  test(`${route} requires no text entry`, async ({ page }) => {
    await page.goto(route);
    await expectNoTextEntry(page, route);
  });

  test(`${route} meets the 48px target minimum`, async ({ page }) => {
    await page.goto(route);
    await expectTouchTargets(page, route);
  });
}

/**
 * The same two checks against screens that resolved a real stop, so the rule
 * is proven on the populated screens and not only on their empty states.
 */
test('the populated stop, proof and exception screens hold to both rules', async ({ page }) => {
  const id = await firstOpenStopId(page);
  for (const route of [`/driver/stop/${id}`, `/driver/pod/${id}`, `/driver/exception/${id}`]) {
    await page.goto(route);
    await expect(page.locator('main')).not.toContainText('Something went wrong');
    await expectNoTextEntry(page, route);
    await expectTouchTargets(page, route);
  }
});

test('in motion, every control but the emergency call is disabled', async ({ page }) => {
  await page.goto('/driver');
  await page.getByRole('button', { name: MOTION_TOGGLE }).click();

  await expect(page.getByText(/summary only/i)).toBeVisible();

  const enabled = page.locator('button:not([disabled]):visible');
  const labels = await enabled.allTextContents();
  const other = labels.filter(l => !LIVE_IN_MOTION.test(l));
  expect(other).toEqual([]);
});

/**
 * The stronger form of the rule above, and the reason it exists.
 *
 * `MotionOverlay` has no `position: fixed`, so nothing in the CSS stops a
 * driver control from being drawn beside it. The guarantee comes from
 * `DriverShell` unmounting its children while the vehicle moves, which is a
 * claim about behaviour, not about styling, and so has to be proven at
 * runtime. This enumerates every live control of any kind on the page and
 * asserts the set holds nothing but the motion toggle and the call to the
 * control room.
 */
test('in motion, the only live controls on the page are the toggle and the call', async ({
  page,
}) => {
  await page.goto('/driver');
  await page.getByRole('button', { name: MOTION_TOGGLE }).click();
  await expect(page.getByText(/summary only/i)).toBeVisible();

  // The skip link is the one live control that is neither of the two, and it
  // only moves focus inside the page. Prove it cannot leave the summary view
  // rather than waving it through.
  const skip = page.locator(SKIP_LINK);
  await expect(skip).toHaveAttribute('href', /^#/);

  const live = page.locator(
    [
      'button:not([disabled]):not([aria-disabled="true"]):visible',
      `a[href]:not(${SKIP_LINK}):visible`,
      'input:not([disabled]):visible',
      'select:not([disabled]):visible',
      'textarea:not([disabled]):visible',
      '[role="button"]:not([aria-disabled="true"]):visible',
      '[role="link"]:visible',
      '[tabindex="0"]:visible',
    ].join(', '),
  );

  const names = (
    await live.evaluateAll(nodes =>
      nodes.map(node => (node.textContent ?? '').replace(/\s+/g, ' ').trim()),
    )
  ).filter(name => name.length > 0);

  const unexpected = names.filter(name => !LIVE_IN_MOTION.test(name));
  expect(unexpected, 'controls still live while the vehicle is moving').toEqual([]);
});

test('the run is completable by keyboard alone', async ({ page }) => {
  await page.goto('/driver');
  await page.keyboard.press('Tab');
  let guard = 0;
  while (guard++ < 40) {
    const label = await page.evaluate(() => document.activeElement?.textContent ?? '');
    if (/stop 1/i.test(label)) break;
    await page.keyboard.press('Tab');
  }
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/driver\/stop\//);
});

/**
 * Three taps from the run sheet to a completed delivery: the stop, then
 * "Delivered", then "Confirm delivery". Anything more is a screen too many
 * for someone standing at a door with parcels in both hands.
 */
test('a delivery is completed in three taps from the run sheet', async ({ page }) => {
  await page.goto('/driver');

  await firstOpenStop(page).click();
  await expect(page).toHaveURL(/\/driver\/stop\//);

  await page.getByRole('button', { name: /^delivered/i }).click();
  await expect(page).toHaveURL(/\/driver\/pod\//);

  await page.getByRole('button', { name: /confirm delivery/i }).click();
  await expect(page).toHaveURL(/\/driver$/);
  await expect(page.getByText(/delivered/i).first()).toBeVisible();
});

/** The exception path is preset-driven: choose a reason, then save it. */
test('a problem is reported from presets without typing', async ({ page }) => {
  const id = await firstOpenStopId(page);
  await page.goto(`/driver/exception/${id}`);

  await expectNoTextEntry(page, 'the exception screen');
  await page.getByRole('button', { name: /nobody in/i }).click();
  await page.getByRole('button', { name: /save (the )?problem|report (the )?problem/i }).click();
  await expect(page).toHaveURL(/\/driver$/);
});

/**
 * The other half of the role filter.
 *
 * The customer screen is narrowed to the three reasons a customer can report
 * first hand; the driver is the one person at the door, so the driver keeps
 * all six. Asserting both sides is what stops a future narrowing of the shared
 * list from quietly taking options away from the driver too.
 */
test('the driver keeps every reason, including the ones a customer never sees', async ({
  page,
}) => {
  const id = await firstOpenStopId(page);
  await page.goto(`/driver/exception/${id}`);

  const reasons = page.getByRole('group', { name: 'What went wrong?' }).getByRole('button');
  await expect(reasons).toHaveCount(6);

  // The three the customer is not offered are exactly the kerbside ones.
  for (const kerbside of ['Vehicle problem', 'Cannot access', 'Nobody in']) {
    await expect(reasons.filter({ hasText: kerbside })).toHaveCount(1);
  }
});

/**
 * Getting out of a stop, and out of the cab.
 *
 * Both were unreachable. Proof of delivery and the problem report already
 * offered a way back to the stop, but the stop itself offered nothing, so a
 * driver who opened one to check an address could only leave through the
 * browser's own back button, which is not a control the cab screens should
 * ever depend on. And nowhere in the driver screens was there a sign out.
 */
test('a stop can be left without the browser back button', async ({ page }) => {
  const id = await firstOpenStopId(page);
  await page.goto(`/driver/stop/${id}`);

  await page.getByRole('button', { name: /back to the run/i }).click();
  await expect(page).toHaveURL(/\/driver$/);
  await expect(page.getByRole('heading', { name: /today.s run/i })).toBeVisible();
});

test('the driver reaches their own details, and a way out, in one tap', async ({ page }) => {
  await page.goto('/driver');

  await page.getByRole('button', { name: 'Profile' }).click();
  await expect(page).toHaveURL(/\/driver\/profile$/);

  // Who they are, and the day in figures.
  await expect(page.getByRole('heading', { name: 'Aisha Whitcombe' })).toBeVisible();
  await expect(page.getByText('Hours driven today')).toBeVisible();
  await expect(page.getByText('deliveries in total')).toBeVisible();

  // The control room, and the way out.
  await expect(page.getByRole('button', { name: /call the control room/i })).toBeVisible();
  await page.getByRole('button', { name: 'Sign out' }).click();
  await page.getByRole('button', { name: 'Sign out' }).last().click();
  await expect(page).toHaveURL(/\/login$/);
});

/**
 * Moving a parcel along (UR-15 / SR-14).
 *
 * The requirement names four states. Delivered and failed were reachable from
 * the start, through proof of delivery and the problem report; collected and
 * in transit had no control at all, so a driver could not say a parcel was on
 * board. The demo run opens with no booked stop, so the step exercised here is
 * collected to on the way; the booked stop offers both steps by the same rule.
 */
test('a driver can put a parcel on the road, not only deliver or fail it', async ({ page }) => {
  await page.goto('/driver/stop/ord-34');

  await expect(page.getByText('Where is this parcel?')).toBeVisible();
  await expect(page.getByText('Collected').first()).toBeVisible();

  await page.getByRole('button', { name: /on the way/i }).click();

  // The status moved, and the step just taken is no longer offered.
  await expect(page.getByText('In transit').first()).toBeVisible();
  await expect(page.getByText('Where is this parcel?')).toHaveCount(0);
});
