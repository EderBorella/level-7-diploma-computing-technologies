import { test, expect, type Page } from '@playwright/test';

/**
 * The management walkthrough: sign in, read the dashboards, settle an
 * exception.
 *
 * Two things are held to account here. The three-click rule, resolving an
 * exception must take no more than three clicks from the landing screen, and
 * chart accessibility: every chart has to carry its figures as a real table
 * as well as a picture. A chart that can only be looked at is a defect, so it
 * is asserted rather than assumed.
 */

async function signInAsManagement(page: Page) {
  await page.goto('/login');
  await page.getByRole('radio', { name: 'Management' }).check();
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page).toHaveURL(/\/management$/);
}

/** The figures a chart's off-screen table carries, row header to first cell. */
async function tableFigures(page: Page, name: RegExp): Promise<Record<string, string>> {
  const table = page.getByRole('table', { name });
  await expect(table).toBeAttached();

  return table.evaluate(node => {
    const out: Record<string, string> = {};
    for (const row of Array.from(node.querySelectorAll('tbody tr'))) {
      const header = row.querySelector('th')?.textContent?.trim() ?? '';
      const cell = row.querySelector('td')?.textContent?.trim() ?? '';
      out[header] = cell;
    }
    return out;
  });
}

test.describe('management dashboards', () => {
  test('the landing screen shows figures counted from the data, not zeroes', async ({ page }) => {
    await signInAsManagement(page);

    await expect(page.getByRole('heading', { level: 1, name: 'Performance' })).toBeVisible();

    const kpis = page.getByRole('region', { name: /service performance on/i });
    await expect(kpis).toBeVisible();

    const card = (label: string) =>
      kpis.locator('li').filter({ has: page.getByRole('heading', { name: label }) });

    // A dashboard that renders but reads zero everywhere is a failure, not a
    // success, so each headline figure is checked for a real value.
    await expect(card('On-time rate')).toContainText(/\d+(\.\d+)?%/);
    await expect(card('On-time rate')).not.toContainText(/(^|\s)0%/);
    await expect(card('Failed-delivery rate')).toContainText('25%');
    await expect(card('Deliveries today')).toContainText('18');
    await expect(card('Active drivers')).toContainText('10');

    // The bar chart and the headline figure have to agree: both count the
    // same completed drops.
    const byDriver = await tableFigures(page, /deliveries by driver/i);
    const total = Object.values(byDriver).reduce((sum, value) => sum + Number(value), 0);
    expect(total).toBe(18);
    expect(Object.keys(byDriver).length).toBeGreaterThan(1);
  });

  test('charts expose their figures as a table', async ({ page }) => {
    await signInAsManagement(page);

    // Deliveries by driver, a bar chart.
    await expect(page.getByRole('img', { name: /deliveries by driver/i })).toBeVisible();
    await expect(page.getByRole('table', { name: /deliveries by driver/i })).toBeAttached();

    // The week behind today, a line chart.
    await expect(
      page.getByRole('img', { name: /bookings and exceptions this week/i }),
    ).toBeVisible();
    await expect(
      page.getByRole('table', { name: /bookings and exceptions this week/i }),
    ).toBeAttached();

    // The picture and the table must carry the same numbers. The bar chart
    // prints its values above the bars, so the two can be compared directly.
    const drawn = await page
      .getByRole('img', { name: /deliveries by driver/i })
      .evaluate(node =>
        Array.from(node.querySelectorAll('text'))
          .map(text => text.textContent?.trim() ?? '')
          .filter(text => /^\d+$/.test(text)),
      );
    const tabled = Object.values(await tableFigures(page, /deliveries by driver/i));
    for (const value of tabled) {
      expect(drawn).toContain(value);
    }

    // Complaints by reason, a donut, on the customer service screen.
    await page.getByRole('link', { name: 'Customer service' }).click();
    await expect(page.getByRole('img', { name: /complaints by reason/i })).toBeVisible();

    const byReason = await tableFigures(page, /complaints by reason/i);
    expect(Object.keys(byReason).length).toBeGreaterThan(1);
    const complaints = Object.values(byReason).reduce((sum, value) => sum + Number(value), 0);
    expect(complaints).toBe(20);
  });

  test('changing the period recounts the customer service screen', async ({ page }) => {
    await signInAsManagement(page);
    await page.getByRole('link', { name: 'Customer service' }).click();

    const kpis = page.getByRole('region', { name: /customer service over/i });
    const card = (label: string) =>
      kpis.locator('li').filter({ has: page.getByRole('heading', { name: label }) });

    await expect(card('Complaints logged')).toContainText('20');
    await expect(card('Bookings taken')).toContainText('60');

    await page.getByLabel('Period', { exact: true }).selectOption('today');

    await expect(card('Complaints logged')).toContainText('14');
    await expect(card('Bookings taken')).toContainText('19');
  });

  test('the reports screen says plainly that downloading does nothing', async ({ page }) => {
    let downloaded = false;
    page.on('download', () => {
      downloaded = true;
    });

    await signInAsManagement(page);
    await page.getByRole('link', { name: 'Reports' }).click();

    await expect(page.getByText('Prototype control: downloading does nothing')).toBeVisible();

    await page.getByRole('button', { name: /Download CSV for Delivery performance/ }).click();
    await expect(page.getByText(/No file was produced for "Delivery performance"/)).toBeVisible();

    expect(downloaded).toBe(false);
  });
});

test('an exception is resolved in three clicks from the landing screen', async ({ page }) => {
  await signInAsManagement(page);

  const openCount = page.getByText(/exceptions? (is|are) still open\./);

  // 1, into the exception queue.
  await page.getByRole('link', { name: 'Exceptions' }).click();
  await expect(page).toHaveURL(/\/management\/exceptions$/);
  await expect(openCount).toHaveText('9 exceptions are still open.');

  // 2, the entry itself.
  await page.getByRole('button', { name: 'Resolve' }).first().click();

  // 3, confirm, because settling one is not undoable in the walkthrough.
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await dialog.getByRole('button', { name: 'Resolve' }).click();

  await expect(page.getByText('Exception resolved')).toBeVisible();
  await expect(openCount).toHaveText('8 exceptions are still open.');
});

test('the exception queue filters by reason and by whether it is settled', async ({ page }) => {
  await signInAsManagement(page);
  await page.getByRole('link', { name: 'Exceptions' }).click();

  const entries = page.getByRole('button', { name: 'Resolve' });
  await expect(entries).toHaveCount(9);

  await page.getByLabel('Filter by reason').selectOption('vehicle-issue');
  const narrowed = await entries.count();
  expect(narrowed).toBeLessThan(9);

  await page.getByLabel('Include exceptions already resolved').check();
  await expect(page.getByText('Resolved').first()).toBeVisible();
});

/**
 * UR-04 asks for the on-time and failed rates "by driver and route". The
 * per-driver half was there as a chart of counts; the per-route half was not
 * there at all, and neither cut showed the rates the requirement names.
 */
test('performance is broken down by driver and by run, with both rates', async ({ page }) => {
  await signInAsManagement(page);

  for (const caption of ['Performance by driver', 'Performance by run']) {
    // The caption is the table's accessible name, so it is what to ask for.
    const table = page.getByRole('table', { name: caption });
    await expect(table).toHaveCount(1);
    // The two rates the requirement names, on every breakdown.
    await expect(table.getByRole('columnheader', { name: /on-time rate/i })).toBeVisible();
    await expect(table.getByRole('columnheader', { name: /failed rate/i })).toBeVisible();

    // Real figures, not an empty table.
    const body = table.getByRole('rowgroup').last();
    await expect(body.getByRole('row').first()).toContainText('%');
  }

  // The run breakdown names runs, which is what makes it the second cut.
  await expect(page.getByRole('table', { name: 'Performance by run' })).toContainText(
    'RUN-2026-08-28',
  );
});
