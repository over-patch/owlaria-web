import { test, expect, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { SITE_ORIGIN } from '../../src/i18n/config';

const mockTag = `
  // gtag.js expects commands and parameter objects from its own window.
  const report = args => {
    if (!(args instanceof Object) || [...args].some(value =>
      value && typeof value === 'object' && !(value instanceof Object)
    )) throw new Error('Cross-frame Google tag command');
    window.report([...args]);
  };
  window.dataLayer.forEach(report);
  window.dataLayer.push = report;
  window.report(['document', location.href, document.referrer]);
`;

const countryUrl = 'https://api.country.is/';
const choiceKey = 'owlaria-web-analytics-v1';

async function intercept(page: Page, id = 'G-TESTONLY01') {
  const commands: [string, string, Record<string, string>][] = [];
  const lookups: string[] = [];
  const region = { country: 'FR' };
  const external: string[] = [];
  const visits: string[] = [];
  await page.exposeFunction('report', (args: (typeof commands)[number]) =>
    commands.push(args),
  );
  // WebKit can hand Apple links to the OS before request interception.
  // Capture the uncancelled activation after the site's document listener.
  if (page.context().browser()?.browserType().name() === 'webkit') {
    await page.exposeFunction('storeVisit', (href: string) =>
      visits.push(href),
    );
    await page.addInitScript(() => {
      window.addEventListener('click', (event) => {
        if (event.defaultPrevented || !(event.target instanceof Element))
          return;
        const link = event.target.closest('a');
        if (
          link instanceof HTMLAnchorElement &&
          link.hostname === 'apps.apple.com'
        ) {
          event.preventDefault();
          (
            window as Window &
              typeof globalThis & { storeVisit: (url: string) => void }
          ).storeVisit(link.href);
        }
      });
    });
  }
  await page.route('**/*', async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.origin === SITE_ORIGIN || url.hostname === 'preview.invalid') {
      const file = 'dist' + url.pathname;
      if (!file.endsWith('/')) return route.fulfill({ path: file });
      const html = await readFile(file + 'index.html', 'utf8');
      return route.fulfill({
        contentType: 'text/html',
        body: html.replace(
          /data-measurement(="[^"]*")?/,
          'data-measurement="' + id + '"',
        ),
      });
    }
    if (url.hostname === 'apps.apple.com') {
      visits.push(request.url());
      return route.fulfill({ status: 204 });
    }
    if (request.url() === countryUrl) {
      lookups.push(request.url());
      expect(request.method()).toBe('GET');
      expect(request.headers().referer).toBeUndefined();
      expect(request.headers().cookie).toBeUndefined();
      return route.fulfill({
        json: { country: region.country, ip: '192.0.2.42' },
        headers: { 'Access-Control-Allow-Origin': '*' },
      });
    }
    external.push(request.url());
    if (url.hostname === 'www.googletagmanager.com') {
      expect(request.headers().referer).toBeUndefined();
      return route.fulfill({ contentType: 'text/javascript', body: mockTag });
    }
    return route.abort();
  });
  return {
    external,
    lookups,
    region,
    visits,
    commands,
    events: () =>
      commands
        .filter(([type]) => type === 'event')
        .map(([, name, fields]) => ({ name, ...fields })),
  };
}

for (const lang of ['en', 'ja']) {
  for (const width of [390, 1440]) {
    test.describe(lang + ' ' + width, () => {
      test.use({
        viewport: { width, height: width === 390 ? 844 : 1000 },
        locale: 'en-US',
        contextOptions: { reducedMotion: 'reduce' },
      });
      const home = SITE_ORIGIN + (lang === 'ja' ? '/ja/' : '/');
      test('Japan starts without saving consent and honors opt-out', async ({
        page,
      }, info) => {
        const { region, lookups, events, external, commands } =
          await intercept(page);
        region.country = 'JP';
        await page.goto(home + '?private=1#secret');
        const panel = page.locator('#analytics-choice');
        await expect
          .poll(() => events())
          .toEqual([
            expect.objectContaining({ name: 'page_view', page_location: home }),
          ]);
        await expect(panel).toBeHidden();
        await page.evaluate(() => document.fonts.ready);
        await info.attach('jp-home-' + lang + width + '.png', {
          body: await page.screenshot(),
          contentType: 'image/png',
        });
        expect(
          await page.evaluate((key) => localStorage.getItem(key), choiceKey),
        ).toBeNull();
        expect(JSON.stringify(commands)).not.toMatch(
          /private|secret|192\.0\.2\.42|country\.is/,
        );
        await page.locator('[data-store]:visible').click();
        await expect
          .poll(() => events().at(-1))
          .toMatchObject({ name: 'web_store_click' });
        await page.locator('#analytics-settings').click();
        await expect(panel).toContainText(lang === 'ja' ? '日本' : 'Japan');
        await info.attach('jp-settings-' + lang + width + '.png', {
          body: await page.screenshot(),
          contentType: 'image/png',
        });
        await page.locator('[data-choice=keep]').click();
        await expect(panel).toBeHidden();
        expect(
          await page.evaluate((key) => localStorage.getItem(key), choiceKey),
        ).toBeNull();
        await page.locator('#analytics-settings').click();
        await page.locator('[data-choice=no]').click();
        await expect(page.locator('iframe')).toHaveCount(0);
        await page.reload();
        await expect(panel).toBeHidden();
        expect(lookups).toHaveLength(1);
        expect(external).toHaveLength(1);
      });
      test('refuse, accept, use links and withdraw', async ({ page }, info) => {
        const { external, visits, events, commands, lookups } =
          await intercept(page);
        await page.goto(home + '?email=private#secret', {
          referer: 'https://example.org/private?secret',
        });
        const settings = page.locator('#analytics-settings');
        const panel = page.locator('#analytics-choice');
        await expect(panel).toBeVisible();
        await page.evaluate(() => document.fonts.ready);
        await info.attach(lang + width + '.png', {
          body: await page.screenshot(),
          contentType: 'image/png',
        });
        expect(external).toEqual([]);
        await page.locator('[data-choice=no]').click();
        await page.reload();
        await expect(panel).toBeHidden();
        await page.locator('[data-get=hero]').click();
        await expect(page).toHaveURL(/#get$/);
        const link = page.locator('[data-store]:visible');
        await link.click();
        await expect.poll(() => visits.length).toBe(1);
        expect(external).toEqual([]);
        await settings.click();
        await page.locator('[data-choice=yes]').click();
        await expect.poll(() => events().length).toBe(1);
        expect(commands).toContainEqual([
          'document',
          SITE_ORIGIN + '/analytics-frame.html',
          '',
        ]);
        expect(commands.slice(0, 3).map(([command]) => command)).toEqual([
          'consent',
          'set',
          'js',
        ]);
        expect(commands[1][1]).toMatchObject({
          send_page_view: false,
          page_location: home,
          page_referrer: '',
          cookie_prefix: 'owlaria',
          allow_google_signals: false,
          allow_ad_personalization_signals: false,
        });
        expect(events()[0]).toMatchObject({
          name: 'page_view',
          page_location: home,
          site_language: lang,
        });
        expect(JSON.stringify(commands)).not.toMatch(/private|secret/);
        for (const placement of ['header', 'hero']) {
          await page.locator('[data-get=' + placement + ']').click();
          await expect(page).toHaveURL(/#get$/);
          await expect
            .poll(() => events().at(-1))
            .toMatchObject({ name: 'web_get_click', placement });
        }
        for (const platform of ['ios', 'macos']) {
          const before = events().length;
          await page.locator('input[value=' + platform + ']').check();
          expect(events()).toHaveLength(before);
          const href = await link.getAttribute('href');
          await link.click();
          await expect.poll(() => visits.at(-1)).toBe(href);
          await expect
            .poll(() => events().at(-1))
            .toMatchObject({
              name: 'web_store_click',
              placement: 'picker',
              store_platform: platform,
            });
        }
        expect(events()).toHaveLength(5);
        for (const path of ['features/', 'plans/']) {
          await page.goto(home + path);
          await expect
            .poll(() => events().at(-1))
            .toMatchObject({ name: 'page_view', page_location: home + path });
          await link.click();
          await expect
            .poll(() => events().at(-1))
            .toMatchObject({
              name: 'web_store_click',
              page_location: home + path,
            });
          if (path === 'features/') {
            await page.locator('[data-get=hero]').click();
            await expect(page).toHaveURL(/#get$/);
            await expect
              .poll(() => events().at(-1))
              .toMatchObject({ name: 'web_get_click', placement: 'hero' });
          }
        }
        await page.evaluate(() => {
          document.cookie = 'owlaria_ga=fixture; Path=/';
        });
        await settings.click();
        await page.locator('[data-choice=no]').click();
        await expect(page.locator('iframe')).toHaveCount(0);
        expect(await page.evaluate(() => document.cookie)).not.toContain(
          'owlaria_ga',
        );
        await page.reload();
        await link.click();
        await expect.poll(() => visits.length).toBe(6);
        expect(external).toEqual(
          Array(3).fill(
            'https://www.googletagmanager.com/gtag/js?id=G-TESTONLY01',
          ),
        );
        expect(events()).toHaveLength(10);
        expect(lookups).toHaveLength(1);
      });
    });
  }
}
test('only the final Japanese page counts on redirect', async ({ page }) => {
  const { events, external, region, lookups } = await intercept(page);
  region.country = 'JP';
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'languages', { value: ['ja-JP'] });
  });
  await page.goto(SITE_ORIGIN + '/?private=1');
  await expect(page).toHaveURL(SITE_ORIGIN + '/ja/?private=1');
  await expect
    .poll(() => events())
    .toEqual([
      expect.objectContaining({
        name: 'page_view',
        page_location: SITE_ORIGIN + '/ja/',
      }),
    ]);
  expect(external).toHaveLength(1);
  expect(lookups).toHaveLength(1);
});
test('no ID stays off', async ({ page }) => {
  const { external, lookups } = await intercept(page, '');
  await page.goto(SITE_ORIGIN);
  await expect(page.locator('#analytics-settings')).toBeHidden();
  expect(external).toEqual([]);
  expect(lookups).toEqual([]);
});
test('preview stays off with an ID', async ({ page }) => {
  const { external, lookups } = await intercept(page);
  await page.goto('https://preview.invalid/');
  await expect(page.locator('#analytics-settings')).toBeHidden();
  expect(external).toEqual([]);
  expect(lookups).toEqual([]);
});

test('direct home clicks need no Get step and repeated clicks do not add views', async ({
  page,
}) => {
  const { events, visits } = await intercept(page);
  await page.goto(SITE_ORIGIN);
  await page.locator('[data-choice=yes]').click();
  const link = page.locator('[data-store]:visible');
  await link.click();
  await link.click();
  await expect.poll(() => visits.length).toBe(2);
  await expect
    .poll(() => events().map((event) => event.name))
    .toEqual(['page_view', 'web_store_click', 'web_store_click']);
});

test('leaving Japan requires opt-in even on the Japanese site', async ({
  page,
}) => {
  const { region, lookups, events, external } = await intercept(page);
  region.country = 'JP';
  await page.goto(SITE_ORIGIN);
  await expect.poll(() => events().length).toBe(1);
  region.country = 'US';
  await page.goto(SITE_ORIGIN + '/ja/');
  await expect(page.locator('#analytics-choice')).toBeVisible();
  expect(lookups).toHaveLength(2);
  expect(external).toHaveLength(1);
});

for (const failure of ['timeout', 'invalid', 'error']) {
  test('country lookup fails closed on ' + failure, async ({ page }) => {
    const { external, events } = await intercept(page);
    await page.route(countryUrl, async (route) => {
      if (failure === 'timeout') return;
      return route.fulfill({
        status: failure === 'error' ? 503 : 200,
        json: { country: failure === 'error' ? 'JP' : 'jp' },
        headers: { 'Access-Control-Allow-Origin': '*' },
      });
    });
    await page.goto(SITE_ORIGIN);
    await expect(page.locator('#analytics-choice')).toBeVisible();
    expect(external).toEqual([]);
    await page.locator('[data-choice=yes]').click();
    await expect.poll(() => events().length).toBe(1);
  });
}

test('a pending country check cannot override a refusal', async ({ page }) => {
  const { external, visits } = await intercept(page);
  await page.route(countryUrl, () => {});
  const lookup = page.waitForRequest(countryUrl);
  await page.goto(SITE_ORIGIN);
  await lookup;
  await page.locator('#analytics-settings').click();
  await page.locator('[data-choice=no]').click();
  await page.locator('[data-store]:visible').click();
  await expect.poll(() => visits.length).toBe(1);
  await expect(page.locator('#analytics-choice')).toBeHidden();
  expect(external).toEqual([]);
});

test('the Japan lookup does not block navigation or replay earlier clicks', async ({
  page,
}) => {
  const { events, external } = await intercept(page);
  let finish!: () => void;
  const result = new Promise<void>((resolve) => {
    finish = resolve;
  });
  await page.route(countryUrl, async (route) => {
    await result;
    await route.fulfill({
      json: { country: 'JP' },
      headers: { 'Access-Control-Allow-Origin': '*' },
    });
  });
  await page.goto(SITE_ORIGIN);
  await page.locator('[data-get=hero]').click();
  await expect(page).toHaveURL(/#get$/);
  expect(external).toEqual([]);
  finish();
  await expect
    .poll(() => events().map((event) => event.name))
    .toEqual(['page_view']);
  await page.locator('[data-store]:visible').click();
  await expect
    .poll(() => events().map((event) => event.name))
    .toEqual(['page_view', 'web_store_click']);
});

test('unreadable preferences require explicit permission', async ({ page }) => {
  const { external, lookups } = await intercept(page);
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('Blocked', 'SecurityError');
      },
    });
  });
  await page.goto(SITE_ORIGIN);
  await expect(page.locator('#analytics-choice')).toBeVisible();
  await page.locator('[data-choice=no]').click();
  await expect(page.locator('#analytics-choice')).toBeHidden();
  expect(external).toEqual([]);
  expect(lookups).toEqual([]);
});
