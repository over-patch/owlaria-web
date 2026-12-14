import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

const availableSite = 'http://127.0.0.1:4323';
const platforms = [
  {
    id: 'macos',
    label: 'Mac App Store',
    device: 'Mac',
    href: 'https://store.example.invalid/macos',
  },
  {
    id: 'ios',
    label: 'App Store',
    device: 'iPhone',
    href: 'https://store.example.invalid/ios',
  },
] as const;

test('the production homepages contain no Store fixture URLs', async () => {
  for (const path of ['dist/index.html', 'dist/ja/index.html']) {
    const html = await readFile(path, 'utf8');
    for (const { href } of platforms) {
      expect(html).not.toContain(href);
    }
  }
});

test('the home store section lets the page background continue across its boundary', async ({
  page,
}) => {
  await page.setViewportSize({ width: 793, height: 853 });
  await page.goto(`${availableSite}/ja/`);
  await expect(page.locator('#get')).toHaveCSS(
    'background-color',
    'rgba(0, 0, 0, 0)',
  );
});

for (const { prefix, pending, storefront, start } of [
  {
    prefix: '',
    pending: 'Coming soon',
    storefront: 'us',
    start: 'Start for free',
  },
  {
    prefix: '/ja',
    pending: '近日公開',
    storefront: 'jp',
    start: '無料で始める',
  },
]) {
  const locale = prefix ? 'ja' : 'en';
  const badgeLabel = (device: string, label: string) =>
    prefix
      ? `${device}版Owlariaを${label}からダウンロード`
      : `Download Owlaria for ${device} on the ${label}`;

  test(`production ${prefix || '/'} Store links select the correct storefront and platform`, async ({
    page,
  }) => {
    const appStoreUrl = `https://apps.apple.com/${storefront}/app/owlaria/id6789928563`;
    for (const route of ['', '/features', '/plans']) {
      const html = await readFile(`dist${prefix}${route}/index.html`, 'utf8');
      await page.setContent(html, { waitUntil: 'domcontentloaded' });

      for (const { id, label, device } of platforms) {
        const link = page.getByTestId(`platform-${id}`).getByRole('link', {
          name: badgeLabel(device, label),
          exact: true,
          includeHidden: true,
        });
        await expect(link).toHaveAttribute(
          'href',
          id === 'macos' ? `${appStoreUrl}?platform=mac` : appStoreUrl,
        );
        await expect(link).toHaveAttribute('rel', 'external');
      }
      await expect(page.getByText(pending, { exact: true })).toHaveCount(0);
    }
  });

  test(`${prefix}/ keeps unconfigured Store actions as text`, async ({
    page,
  }) => {
    await page.goto(`${prefix}/`);

    for (const { id } of platforms) {
      const card = page.getByTestId(`platform-${id}`);
      await expect(card.getByText(pending, { exact: true })).toBeVisible();
      await expect(card.getByRole('link')).toHaveCount(0);
      await expect(card.locator('img')).toHaveCount(0);
    }

    await page.goto(`${prefix}/features/`);
    const currentRelease = page.locator('.feature-platform-current');
    await expect(
      currentRelease.getByText(pending, { exact: true }),
    ).toHaveCount(2);
    await expect(currentRelease.getByRole('link')).toHaveCount(0);
    await expect(currentRelease.getByRole('radiogroup')).toHaveCount(0);

    await page.goto(`${prefix}/plans/`);
    const plans = page.locator('#get');
    await expect(plans.getByText(pending, { exact: true })).toHaveCount(2);
    await expect(plans.getByRole('link')).toHaveCount(0);
    await expect(plans.getByRole('radiogroup')).toHaveCount(0);
  });

  for (const width of [320, 515, 852, 1440]) {
    test(`${prefix}/ store badges fit both layouts with clear space at ${width}px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 853 });
      for (const route of ['', '/features', '/plans']) {
        await page.goto(`${availableSite}${prefix}${route}/`);
        await page.evaluate(() => document.fonts.ready);
        await expect(
          page.locator('.platform-grid img:visible, .destination img:visible'),
        ).toHaveCount(1);
        if (!route) {
          const section = page.locator('#get');
          await expect(section.locator('h2')).toHaveText(
            prefix ? 'Owlariaを入手' : 'Get Owlaria',
          );
          await expect(
            section.getByText(
              prefix
                ? '1ライブラリ・100冊まで無料'
                : 'Free for 1 library and up to 100 books',
              { exact: true },
            ),
          ).toHaveCount(1);
          await expect(section.locator('.free-note')).toContainText(
            prefix ? 'すべての機能を使えます。' : 'Every feature is included.',
          );
          const free = (await section.locator('.free-note').boundingBox())!;
          const cards = (await section.getByRole('radiogroup').boundingBox())!;
          expect(free.y + free.height).toBeLessThan(cards.y);
        }
        if (route === '/features') {
          const currentRelease = page.locator('.feature-platform-current');
          await expect(currentRelease.getByRole('heading')).toHaveCount(0);
          await expect(currentRelease.getByRole('radiogroup')).toBeVisible();
        }
        const id = width <= 768 ? 'ios' : 'macos';
        const card = page.getByTestId(`platform-${id}`);
        const badge = card.locator('img');
        await expect(badge).toBeVisible();
        await expect(badge).toHaveAttribute(
          'src',
          `/badges/${id}-${locale}.svg`,
        );
        const image = await badge.evaluate(async (el: HTMLImageElement) => {
          await el.decode();
          return { width: el.naturalWidth, height: el.naturalHeight };
        });
        await badge.scrollIntoViewIfNeeded();
        const box = (await badge.boundingBox())!;
        const edge = (await card.boundingBox())!;
        const title = (await page
          .locator('#get')
          .getByRole('radiogroup')
          .boundingBox())!;
        expect(box.height).toBeGreaterThanOrEqual(40);
        expect(
          Math.abs(box.width - (box.height * image.width) / image.height),
        ).toBeLessThan(1);
        expect(
          Math.min(
            box.x - edge.x,
            edge.x + edge.width - box.x - box.width,
            box.y - edge.y,
            edge.y + edge.height - box.y - box.height,
          ),
        ).toBeGreaterThanOrEqual(box.height / 4);
        expect(
          Math.max(
            box.x - title.x - title.width,
            box.y - title.y - title.height,
          ),
        ).toBeGreaterThanOrEqual(box.height / 4);
        await badge.hover();
        await card.getByRole('link').focus();
        await expect(badge).toHaveCSS('transform', 'none');
        expect(await badge.evaluate((el) => el.getAnimations().length)).toBe(0);
        expect(await badge.boundingBox()).toEqual(box);
      }
    });
  }

  test(`${prefix}/ switches store links in place without JavaScript`, async ({
    browser,
  }) => {
    const page = await browser.newPage({
      javaScriptEnabled: false,
      reducedMotion: 'reduce',
      viewport: { width: 515, height: 853 },
    });
    try {
      for (const route of ['', '/features', '/plans']) {
        await page.goto(`${availableSite}${prefix}${route}/#get`);
        const panel = page.locator('#get .store-picker');
        const badge = panel.getByRole('link');
        const center = async () => {
          const box = (await badge.boundingBox())!;
          return [box.x + box.width / 2, box.y + box.height / 2];
        };
        await panel.getByRole('radio', { name: 'Mac' }).focus();
        const origin = await center();
        for (const { device, href } of [...platforms].reverse()) {
          await page.keyboard.press(
            device === 'iPhone' ? 'ArrowRight' : 'ArrowLeft',
          );
          await expect(
            panel.getByRole('radio', { name: device }),
          ).toBeChecked();
          await expect(badge).toHaveCount(1);
          await expect(badge).toHaveAttribute('href', href);
          // The two SVG aspect ratios round to different subpixels.
          const [x, y] = await center();
          expect(x).toBeCloseTo(origin[0]!, 1);
          expect(y).toBeCloseTo(origin[1]!, 1);
        }
      }
    } finally {
      await page.close();
    }
  });

  for (const width of [1440, 390]) {
    test(`${prefix}/ opens each configured Store link at ${width}px`, async ({
      page,
    }, testInfo) => {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 1000 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.route('https://store.example.invalid/**', (route) =>
        route.fulfill({ body: 'Store fixture destination' }),
      );
      await page.goto(`${availableSite}${prefix}/`);
      await expect(page.getByText(pending, { exact: true })).toHaveCount(0);

      const heroAction = page
        .locator('.hero-actions')
        .getByRole('link', { name: start });
      const headerAction = page.locator('header a[href="#get"]');
      for (const action of [heroAction, headerAction]) {
        await expect(action).toBeInViewport({ ratio: 1 });
        const menu = page.locator('[data-menu-toggle]');
        if (action === headerAction && width === 390) {
          await menu.click();
          await expect(menu).toHaveAttribute('aria-expanded', 'true');
        }
        await action.click();
        await expect(page).toHaveURL(`${availableSite}${prefix}/#get`);
        await expect(page.locator('#get').getByRole('link')).toBeInViewport();
        if (action === headerAction && width === 390) {
          await expect(menu).toHaveAttribute('aria-expanded', 'false');
          await expect(page.locator('#primary-navigation')).toBeHidden();
          await page.keyboard.press('Escape');
          await expect(page.locator('#get')).toBeFocused();
          await page.keyboard.press('Tab');
          await expect(
            page.locator('#get').getByRole('radio', { name: 'iPhone' }),
          ).toBeFocused();
        }
        await page.evaluate(() => window.scrollTo(0, 0));
      }
      await page.locator('.hero-actions .secondary-link').click();
      await expect(page.locator('#feature-heading')).toBeInViewport();
      await testInfo.attach('Store actions', {
        body: await page.locator('#get').screenshot(),
        contentType: 'image/png',
      });

      for (const { id, label, href, device } of platforms) {
        const group = page.locator('#get').getByRole('radiogroup');
        const radio = group.getByRole('radio', { name: device, exact: true });
        if (width === 1440) {
          await group.getByRole('radio', { checked: true }).focus();
          if (!(await radio.isChecked()))
            await page.keyboard.press('ArrowRight');
          await expect(radio).toBeFocused();
          await page.keyboard.press('Tab');
        } else {
          await radio.check();
        }
        await expect(radio).toBeChecked();
        const card = page.getByTestId(`platform-${id}`);
        const link = card.getByRole('link', {
          name: badgeLabel(device, label),
          exact: true,
        });
        await expect(link).toBeVisible();
        await expect(link.locator('img')).toHaveAttribute(
          'src',
          `/badges/${id}-${locale}.svg`,
        );
        await expect(link).toHaveAttribute('href', href);
        await expect(link).toHaveAttribute('rel', 'external');

        if (width === 1440) {
          await expect(link).toBeFocused();
          await page.keyboard.press('Shift+Tab');
          await page.keyboard.press('Tab');
          await expect(link).toBeFocused();
          await expect(link).toHaveCSS('outline-style', 'solid');
          await page.keyboard.press('Enter');
        } else {
          await link.click();
        }

        await expect(page).toHaveURL(href);
        await page.goBack();
      }

      if (width === 1440) {
        await page.goto(`${availableSite}${prefix}/plans/`);
        const group = page.locator('#get').getByRole('radiogroup');
        for (const { id, label, href, device } of platforms) {
          await group.getByRole('radio', { name: device, exact: true }).check();
          await expect(
            page.getByTestId(`platform-${id}`).getByRole('link', {
              name: badgeLabel(device, label),
              exact: true,
            }),
          ).toHaveAttribute('href', href);
        }
        await page.goto(`${availableSite}${prefix}/features/`);
        await expect(page.getByText(pending, { exact: true })).toHaveCount(0);
      }
    });
  }
}
