import { expect, test } from '@playwright/test';

for (const locale of [
  {
    root: '/',
    plans: '/plans/',
    alternate: '/ja/plans/',
    cta: 'Compare plans',
    title: 'Plans & Pricing',
    heading: 'Read for free. Grow with Plus.',
    intro: 'Every feature is included in both Free and Plus.',
    columns: ['What’s included', 'Free', 'Owlaria Plus'],
    rows: [
      ['Libraries', '1', 'No limit'],
      ['Books', 'Up to 100', 'No limit'],
    ],
    availability: 'Check availability',
    conditions: 'Plus purchase details',
    note: 'one-time in-app purchase per operating system',
  },
  {
    root: '/ja/',
    plans: '/ja/plans/',
    alternate: '/plans/',
    cta: 'プランを比較する',
    title: 'プランと料金',
    heading: '無料で読む。本が増えたらPlusへ。',
    intro: '無料版もPlusも、すべての機能を使えます。',
    columns: ['比較項目', '無料版', 'Owlaria Plus'],
    rows: [
      ['ライブラリ数', '1つまで', '上限なし'],
      ['登録冊数', '100冊まで', '上限なし'],
    ],
    availability: '配信状況を確認',
    conditions: 'Plusの購入条件',
    note: 'OSごとの買い切り',
  },
]) {
  test(`${locale.plans} home comparison action reaches the comparison`, async ({
    page,
  }) => {
    await page.goto(locale.root);
    await page
      .locator('.hero-actions')
      .getByRole('link', { name: locale.cta })
      .click();
    await expect(page).toHaveURL(locale.plans);
    await expect(page.getByRole('heading', { level: 1 })).toHaveAccessibleName(
      locale.heading,
    );
    await expect(page.getByText(locale.intro, { exact: true })).toHaveCount(1);
    await expect(page.locator('#comparison-note')).toContainText(locale.note);
    const table = page.getByRole('table');
    await expect(table.getByRole('columnheader')).toHaveText(locale.columns);
    await expect(table.getByRole('columnheader')).toHaveCount(3);
    await expect(table.getByRole('rowheader')).toHaveCount(2);
    for (const [heading, free, plus] of locale.rows) {
      const row = table.getByRole('row').filter({
        has: page.getByRole('rowheader', { name: heading, exact: true }),
      });
      await expect(row.getByRole('cell')).toHaveText([free, plus]);
    }
    await expect(
      page.locator('main a[href="' + locale.root + 'support/purchases/"]'),
    ).toBeVisible();
    await page.getByTestId('header-locale-switch').click();
    await expect(page).toHaveURL(locale.alternate);
  });

  test(`${locale.plans} product and support navigation reach the comparison`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(locale.root);
    await page.locator('[data-menu-toggle]').click();
    await page
      .locator('.site-navigation')
      .getByRole('link', { name: locale.title, exact: true })
      .click();
    await expect(page).toHaveURL(locale.plans);
    await page.goto(locale.root);
    await expect(
      page
        .locator('.site-footer')
        .getByRole('link', { name: locale.title, exact: true }),
    ).toHaveAttribute('href', locale.plans);
    const teaser = page.locator('.plans-teaser');
    const platform = page.locator('.platform-section');
    expect(
      await teaser.evaluate(
        (element, next) =>
          Boolean(
            element.compareDocumentPosition(next as Node) &
            Node.DOCUMENT_POSITION_FOLLOWING,
          ),
        await platform.elementHandle(),
      ),
    ).toBe(true);
    await teaser.getByRole('link', { name: locale.cta }).click();
    await expect(page).toHaveURL(locale.plans);
    await page.goto(locale.root + 'features/');
    await page.locator('main').getByRole('link', { name: locale.cta }).click();
    await expect(page).toHaveURL(locale.plans);
    await page
      .locator('main a[href="' + locale.root + 'support/purchases/"]')
      .click();
    await page.locator('main').getByRole('link', { name: locale.cta }).click();
    await expect(page).toHaveURL(locale.plans);
  });

  test(`${locale.plans} comparison remains usable without JavaScript on narrow screens`, async ({
    browser,
  }) => {
    const context = await browser.newContext({
      javaScriptEnabled: false,
      reducedMotion: 'reduce',
      viewport: { width: 320, height: 740 },
    });
    const page = await context.newPage();
    await page.goto(locale.plans);
    await expect(page.getByRole('table')).toBeVisible();
    await expect(page.getByRole('columnheader')).toHaveCount(3);
    await expect(page.getByRole('rowheader')).toHaveCount(2);
    await page.getByRole('link', { name: locale.conditions }).press('Enter');
    await expect(page).toHaveURL(locale.plans + '#conditions-title');
    await expect(page.locator('#conditions-title')).toBeFocused();
    await page.getByRole('link', { name: locale.availability }).press('Enter');
    await expect(page).toHaveURL(locale.plans + '#availability-title');
    await expect(page.locator('#availability-title')).toBeFocused();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await expect(page.locator('main .platform-action--pending')).toHaveCount(2);
    await expect(page.locator('main .platform-card a')).toHaveCount(0);
    await context.close();
  });
}

for (const width of [769, 960, 961]) {
  test(`navigation stays readable at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/plans/');
    if (width <= 960) {
      await expect(page.locator('[data-menu-toggle]')).toBeVisible();
      await page.locator('[data-menu-toggle]').click();
    }
    const links = page.locator('.site-navigation a');
    for (const link of await links.all()) {
      await expect(link).toBeVisible();
      const lines = await link.evaluate((element) => {
        const range = document.createRange();
        range.selectNodeContents(element);
        return range.getClientRects().length;
      });
      expect(lines).toBe(1);
    }
  });
}

test('comparison uses aligned, labeled columns at each width', async ({
  page,
}) => {
  for (const width of [320, 390, 852, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    for (const route of ['/plans/', '/ja/plans/']) {
      await page.goto(route);
      await page.evaluate(() => document.fonts.ready);
      const geometry = await page
        .locator('#comparison table')
        .evaluate((table: HTMLTableElement) =>
          [...table.rows].map((row) =>
            [...row.cells].map((cell) => {
              const bounds = cell.getBoundingClientRect();
              const range = document.createRange();
              range.selectNodeContents(cell);
              const content = range.getBoundingClientRect();
              return {
                x: bounds.x,
                y: bounds.y,
                scope: cell.scope,
                fits:
                  content.left >= bounds.left && content.right <= bounds.right,
              };
            }),
          ),
        );
      const [head, ...rows] = geometry;
      expect(head.map(({ scope }) => scope)).toEqual(['col', 'col', 'col']);
      for (const row of rows) {
        expect(row.map(({ scope }) => scope)).toEqual(['row', '', '']);
        expect(row.map(({ x }) => x)).toEqual(head.map(({ x }) => x));
        expect(row[0].x).toBeLessThan(row[1].x);
        expect(row[1].x).toBeLessThan(row[2].x);
        expect(row.every(({ y, fits }) => y === row[0].y && fits)).toBe(true);
      }
      await expect(page.locator('#comparison')).toBeInViewport({ ratio: 1 });
    }
  }
});

for (const root of ['/', '/ja/']) {
  test(`${root}plans show comparison and availability before purchase and feature details`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${root}plans/`);
    await expect(
      page.locator(
        '.plans-overview + #get + #purchase + .plans-support + .plans-features',
      ),
    ).toHaveCount(1);
    await page.locator('#included-features-title').click();
    await expect(page).toHaveURL(`${root}features/`);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });
}
