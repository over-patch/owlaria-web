import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';

const availableSite = 'http://127.0.0.1:4323';
const platforms = [
  {
    id: 'macos',
    label: 'Mac App Store',
    href: 'https://store.example.invalid/macos',
  },
  {
    id: 'ios',
    label: 'App Store',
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

for (const { prefix, pending } of [
  { prefix: '', pending: 'Coming soon' },
  { prefix: '/ja', pending: '近日公開' },
]) {
  test(`${prefix}/ keeps unconfigured Store actions as text`, async ({
    page,
  }) => {
    await page.goto(`${prefix}/`);

    for (const { id } of platforms) {
      const card = page.getByTestId(`platform-${id}`);
      await expect(card.getByText(pending, { exact: true })).toBeVisible();
      await expect(card.getByRole('link')).toHaveCount(0);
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

      await testInfo.attach('Store actions', {
        body: await page.locator('.platform-grid').screenshot(),
        contentType: 'image/png',
      });

      for (const { id, label, href } of platforms) {
        const card = page.getByTestId(`platform-${id}`);
        const link = card.getByRole('link', { name: label, exact: true });
        await expect(link).toBeVisible();
        await expect(card.getByText(label, { exact: true })).toHaveCount(1);
        await expect(link).toHaveAttribute('href', href);
        await expect(link).toHaveAttribute('rel', 'external');

        if (width === 1440) {
          await link.focus();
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
        for (const { id, label, href } of platforms) {
          await expect(
            page
              .getByTestId(`platform-${id}`)
              .getByRole('link', { name: label, exact: true }),
          ).toHaveAttribute('href', href);
        }
        await page.goto(`${availableSite}${prefix}/features/`);
        await expect(page.getByText(pending, { exact: true })).toHaveCount(0);
      }
    });
  }
}
