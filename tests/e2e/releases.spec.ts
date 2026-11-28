import { readFile, readdir, stat } from 'node:fs/promises';
import { resolve } from 'node:path';
import { expect, test } from '@playwright/test';

const origin = 'https://owlaria.overpatch.dev';
const privateDecoy = await readFile(
  resolve('tests/fixtures/private-release-decoys/internal.md'),
  'utf8',
);
const nonPublicSentinels = privateDecoy
  .split('\n')
  .filter((line) => /^(?:#|- )/.test(line))
  .map((line) => line.replace(/^(?:# |- )/, ''));

test('English and Japanese indexes publish paired releases in descending order', async ({
  page,
}) => {
  for (const expected of [
    {
      path: '/releases/',
      lang: 'en',
      heading: 'Owlaria release notes',
      listLabel: 'Published releases',
      versions: ['1.10.0', '1.0.0'],
    },
    {
      path: '/ja/releases/',
      lang: 'ja',
      heading: 'Owlaria リリースノート',
      listLabel: '公開済みリリース',
      versions: ['1.10.0', '1.0.0'],
    },
  ] as const) {
    const response = await page.goto(expected.path);

    expect(response?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', expected.lang);
    await expect(
      page.getByRole('heading', { level: 1, name: expected.heading }),
    ).toBeVisible();
    const links = page
      .getByRole('list', { name: expected.listLabel })
      .getByRole('link');
    await expect(links).toHaveCount(2);
    await expect(links.nth(0)).toContainText(expected.versions[0]);
    await expect(links.nth(1)).toContainText(expected.versions[1]);
  }
});

test('Japanese release index title stays on one line when space is available', async ({
  page,
}) => {
  await page.setViewportSize({ width: 990, height: 862 });
  await page.goto('/ja/releases/');

  const heading = page.getByRole('heading', {
    level: 1,
    name: 'Owlaria リリースノート',
  });
  await expect(heading).toBeVisible();
  expect(
    await heading.evaluate((element) => {
      const range = document.createRange();
      range.selectNodeContents(element);
      return range.getClientRects().length;
    }),
  ).toBe(1);
});

test('release details render reviewed Markdown and preserve the version across locales', async ({
  page,
}) => {
  await page.goto('/releases/1.0.0/');

  await expect(
    page.getByRole('heading', { level: 1, name: 'Owlaria 1.0.0' }),
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { level: 2, name: 'Highlights' }),
  ).toBeVisible();
  await expect(
    page.getByText('Public route verification fixture.'),
  ).toBeVisible();
  await expect(page.getByTestId('header-locale-switch')).toHaveAttribute(
    'href',
    '/ja/releases/1.0.0/',
  );

  await page.getByTestId('header-locale-switch').click();
  await expect(page).toHaveURL('/ja/releases/1.0.0/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'ja');
  await expect(
    page.getByRole('heading', { level: 2, name: 'ハイライト' }),
  ).toBeVisible();
  await expect(page.getByText('公開ルート確認用のfixtureです。')).toBeVisible();
});

test('detail pages publish canonical and reciprocal locale metadata', async ({
  page,
}) => {
  for (const expected of [
    {
      path: '/releases/1.0.0/',
      canonical: `${origin}/releases/1.0.0/`,
    },
    {
      path: '/ja/releases/1.0.0/',
      canonical: `${origin}/ja/releases/1.0.0/`,
    },
  ]) {
    await page.goto(expected.path);

    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      expected.canonical,
    );
    await expect(page.locator('link[hreflang="en"]')).toHaveAttribute(
      'href',
      `${origin}/releases/1.0.0/`,
    );
    await expect(page.locator('link[hreflang="ja"]')).toHaveAttribute(
      'href',
      `${origin}/ja/releases/1.0.0/`,
    );
    await expect(page.locator('link[hreflang="x-default"]')).toHaveAttribute(
      'href',
      `${origin}/releases/1.0.0/`,
    );
  }
});

test('detail descriptions name only the platforms in each release', async ({
  page,
}) => {
  for (const expected of [
    {
      path: '/releases/1.0.0/',
      description: 'What changed in Owlaria 1.0.0 for macOS and iOS.',
    },
    {
      path: '/releases/1.10.0/',
      description: 'What changed in Owlaria 1.10.0 for macOS.',
    },
    {
      path: '/ja/releases/1.0.0/',
      description: 'macOS・iOS版Owlaria 1.0.0の変更内容です。',
    },
    {
      path: '/ja/releases/1.10.0/',
      description: 'macOS版Owlaria 1.10.0の変更内容です。',
    },
  ]) {
    await page.goto(expected.path);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      'content',
      expected.description,
    );
  }
});

test('release navigation works from the keyboard', async ({ page }) => {
  await page.goto('/releases/');
  const releaseLink = page.getByRole('link', { name: /Version 1\.0\.0/ });

  await releaseLink.focus();
  await expect(releaseLink).toBeFocused();
  await page.keyboard.press('Enter');

  await expect(page).toHaveURL('/releases/1.0.0/');
  await expect(
    page.getByRole('heading', { level: 1, name: 'Owlaria 1.0.0' }),
  ).toBeVisible();
});

test('the date area of a release card opens its detail', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/releases/');
  const date = page.locator('.release-card time').first();
  await date.scrollIntoViewIfNeeded();
  const { x, y, width, height } = (await date.boundingBox())!;

  await page.mouse.click(x + width / 2, y + height / 2);
  await expect(page).toHaveURL('/releases/1.10.0/');
});

test('release pages stay readable at a mobile viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });

  for (const path of ['/releases/', '/releases/1.0.0/']) {
    await page.goto(path);
    const hasHorizontalOverflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth,
    );

    expect(hasHorizontalOverflow).toBe(false);
  }

  await page.goto('/releases/');
  const columns = await page
    .getByRole('list', { name: 'Published releases' })
    .evaluate((element) => getComputedStyle(element).gridTemplateColumns);
  expect(columns.split(' ')).toHaveLength(1);
});

test('the production build reflects real release content without test fixtures', async ({
  page,
}) => {
  for (const locale of ['en', 'ja'] as const) {
    const prefix = locale === 'ja' ? '/ja' : '';
    const sourceFiles = (
      await readdir(resolve(`src/content/releases/${locale}`))
    ).filter((filename) => filename.endsWith('.md'));
    const indexHtml = await readFile(
      resolve(`dist${prefix}/releases/index.html`),
      'utf8',
    );
    await page.setContent(indexHtml);
    if (sourceFiles.length === 0) {
      await expect(
        page.getByRole('heading', {
          level: 2,
          name:
            locale === 'en'
              ? 'No release notes yet'
              : '公開済みのリリースはまだありません',
        }),
      ).toBeVisible();
      await expect(
        stat(resolve(`dist${prefix}/releases/1.0.0`)),
      ).rejects.toMatchObject({
        code: 'ENOENT',
      });
      continue;
    }
    const links = page
      .getByRole('list', {
        name: locale === 'en' ? 'Published releases' : '公開済みリリース',
      })
      .getByRole('link');
    await expect(links).toHaveCount(sourceFiles.length);
    for (const filename of sourceFiles) {
      const version = filename.replace(/\.md$/, '');
      const detailPath = `${prefix}/releases/${version}/`;
      await expect(
        page
          .getByRole('list', {
            name: locale === 'en' ? 'Published releases' : '公開済みリリース',
          })
          .getByRole('link', {
            name: `${locale === 'en' ? 'Version' : 'バージョン'} ${version}`,
            exact: true,
          }),
      ).toHaveAttribute('href', detailPath);
      const detailHtml = await readFile(
        resolve(`dist${detailPath}index.html`),
        'utf8',
      );
      await page.setContent(detailHtml);
      await expect(page.locator('html')).toHaveAttribute('lang', locale);
      await expect(
        page.getByRole('heading', { level: 1, name: `Owlaria ${version}` }),
      ).toBeVisible();
      await expect(page.getByTestId('header-locale-switch')).toHaveAttribute(
        'href',
        `${locale === 'en' ? '/ja' : ''}/releases/${version}/`,
      );
      expect(detailHtml).not.toContain('Public route verification fixture.');
      expect(detailHtml).not.toContain('公開ルート確認用のfixtureです。');
      for (const sentinel of nonPublicSentinels)
        expect(detailHtml).not.toContain(sentinel);
      // Return to the index before verifying the next release's link.
      await page.setContent(indexHtml);
    }
  }
});

test('generated release pages exclude non-public metadata and copy', async ({
  page,
}) => {
  expect(nonPublicSentinels).toHaveLength(5);

  for (const path of [
    '/releases/',
    '/ja/releases/',
    '/releases/1.0.0/',
    '/ja/releases/1.0.0/',
  ]) {
    await page.goto(path);
    const body = await page.locator('body').innerText();

    for (const sentinel of nonPublicSentinels) {
      expect(body).not.toContain(sentinel);
    }
  }

  const generatedReleasePages = await Promise.all(
    [
      'releases/index.html',
      'releases/1.0.0/index.html',
      'ja/releases/index.html',
      'ja/releases/1.0.0/index.html',
    ].map((path) =>
      readFile(resolve('test-results/release-fixtures-site', path), 'utf8'),
    ),
  );
  const generatedHtml = generatedReleasePages.join('\n');
  for (const sentinel of nonPublicSentinels) {
    expect(generatedHtml).not.toContain(sentinel);
  }
});
