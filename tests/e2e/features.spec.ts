import { expect, test } from '@playwright/test';

const availableSite = 'http://127.0.0.1:4323';

test('the feature hero glow fades out above the chapter navigation', async ({
  page,
}) => {
  const width = 664;
  await page.setViewportSize({ width, height: 853 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/ja/features/');
  await page.evaluate(() => document.fonts.ready);
  const navigation = page.locator('.feature-jump-nav');
  await navigation.evaluate((element) => {
    window.scrollTo(
      0,
      window.scrollY + element.getBoundingClientRect().top - 300,
    );
  });
  const seam = Math.round(
    await navigation.evaluate((element) => element.getBoundingClientRect().top),
  );
  const strip = await page.screenshot({
    clip: { x: width / 2 - 3, y: seam - 2, width: 6, height: 4 },
    scale: 'css',
  });
  const maxChannelChange = await page.evaluate(async (data) => {
    const image = new Image();
    image.src = `data:image/png;base64,${data}`;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = image.width;
    canvas.height = image.height;
    const context = canvas.getContext('2d')!;
    context.drawImage(image, 0, 0);
    const top = context.getImageData(2, 0, 1, 1).data;
    const bottom = context.getImageData(2, 3, 1, 1).data;
    return Math.max(
      ...[0, 1, 2].map((index) => Math.abs(top[index]! - bottom[index]!)),
    );
  }, strip.toString('base64'));
  expect(maxChannelChange).toBeLessThanOrEqual(3);
});

for (const locale of [
  {
    path: '/features/',
    heading: 'Find it. Group it. Get reading.',
    desktopLines: ['Find it. Group it.', 'Get reading.'],
    mobileLines: ['Find it. Group it.', 'Get reading.'],
    previewAlt: 'Comics in Owlaria',
    start: 'Start for free',
    sourcesHeading: 'Connect your folders. Keep your storage clean.',
    viewerLabel: 'Comic viewer',
    navigationLabels: [
      'Sources',
      'Organize',
      'Library',
      'Viewer',
      'Statistics',
      'Settings',
    ],
    temporaryViewerHeading: 'No library required. Just open and read.',
    temporaryViewerBody:
      'Open a single comic from your usual folders without creating a library.',
    temporaryViewerMethods: [
      'Open from Finder',
      'Drag and drop',
      'Resume later',
    ],
    temporaryViewerFinderBody:
      'Associate ZIP or CBZ files with Owlaria, then double-click to open.',
    imageFormatLabelPhrases: ['Image formats', 'read inside archives'],
    imageFormatLabelSeparator: ' ',
    implementationBackedFeatures: [
      'Read metadata from file names',
      'Build series from folders',
      'Zoom and spreads',
    ],
    language: '日本語',
    languageHref: '/ja/features/',
    freeNote: 'Use every feature free with one library and up to 100 books.',
    environmentHeading: 'Bring your NAS library into Owlaria.',
    environmentBody: 'Use shared folders on your network from Mac and iPhone.',
    environmentSupport: 'Supports SMB 2.0 or later',
    macOnly: 'Mac only',
    actions: [
      { name: 'Compare plans', href: '/plans/' },
      { name: 'View release information', href: '/releases/' },
      { name: 'Back to overview', href: '/' },
    ],
  },
  {
    path: '/ja/features/',
    heading: '探す。まとめる。じっくり読む。',
    desktopLines: ['探す。まとめる。', 'じっくり読む。'],
    mobileLines: ['探す。まとめる。', 'じっくり読む。'],
    previewAlt: 'Owlariaでコミックを表示した画面',
    start: '無料で始める',
    sourcesHeading: 'フォルダを統合。元のフォルダは汚さない。',
    viewerLabel: 'コミックビューア',
    navigationLabels: [
      'フォルダ',
      '整理',
      'ライブラリ',
      'ビューア',
      '統計',
      '設定',
    ],
    temporaryViewerHeading: 'ライブラリを作らず、そのまま読む。',
    temporaryViewerBody:
      'ライブラリを作らず、いつものフォルダから一冊だけ開く単体ビューアとしても使えます。',
    temporaryViewerMethods: [
      'Finderから直接',
      'ドラッグ＆ドロップ',
      '続きから再開',
    ],
    temporaryViewerFinderBody:
      'ZIP・CBZなどを関連付け、ダブルクリックで開けます。',
    imageFormatLabelPhrases: ['アーカイブ内で', '読める画像形式'],
    imageFormatLabelSeparator: '',
    implementationBackedFeatures: [
      'ファイル名から情報を取り込む',
      'フォルダ単位でシリーズ化',
      '拡大と見開き',
    ],
    language: 'English',
    languageHref: '/features/',
    freeNote: 'すべての機能を1ライブラリ・100冊まで無料で利用できます。',
    environmentHeading: 'NASのコミックを、そのままライブラリへ。',
    environmentBody:
      'ネットワーク上の共有フォルダを、MacとiPhoneから利用できます。',
    environmentSupport: 'SMB 2.0以降に対応',
    macOnly: 'Macのみ',
    actions: [
      { name: 'プランを比較する', href: '/ja/plans/' },
      { name: 'リリース情報を見る', href: '/ja/releases/' },
      { name: '概要へ戻る', href: '/ja/' },
    ],
  },
] as const) {
  test(`${locale.path} focuses the selected feature after keyboard navigation`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(locale.path);

    const viewerLink = page
      .locator('.feature-jump-nav')
      .getByRole('link', { name: /Viewer|ビューア/ });
    await viewerLink.focus();
    await viewerLink.press('Enter');

    await expect(page).toHaveURL(/#viewer$/);
    await expect(page.locator('#viewer')).toBeFocused();
  });

  test(`${locale.path} shows each complete product screenshot on mobile`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(locale.path);

    const screenshots = page.getByTestId('feature-product-preview');
    await expect(screenshots).toHaveCount(3);
    for (const screenshot of await screenshots.all()) {
      await screenshot.scrollIntoViewIfNeeded();
      const image = screenshot.getByRole('img');
      await expect
        .poll(() =>
          image.evaluate((element: HTMLImageElement) => element.naturalWidth),
        )
        .toBeGreaterThan(0);
      const ratios = await image.evaluate((element: HTMLImageElement) => {
        const box = element.getBoundingClientRect();
        return {
          source: element.naturalWidth / element.naturalHeight,
          rendered: box.width / box.height,
          declaredSize: [
            Number(element.getAttribute('width')),
            Number(element.getAttribute('height')),
          ],
          sourceSize: [element.naturalWidth, element.naturalHeight],
        };
      });
      expect(ratios.declaredSize).toEqual(ratios.sourceSize);
      expect(ratios.rendered).toBeCloseTo(ratios.source, 2);
    }
  });

  test(`${locale.path} shows a real product screen and start action on the first screen`, async ({
    page,
  }) => {
    for (const { viewport, imageName } of [
      {
        viewport: { width: 1440, height: 900 },
        imageName: 'owlaria-viewer-macos-clean.webp',
      },
      {
        viewport: { width: 390, height: 844 },
        imageName: 'owlaria-library-ios.webp',
      },
    ]) {
      await page.setViewportSize(viewport);
      await page.goto(`${availableSite}${locale.path}`);
      const hero = page.locator('.features-hero');
      const preview = hero.getByRole('img', { name: locale.previewAlt });
      await expect(preview).toBeInViewport({ ratio: 0.8 });
      expect(
        await preview.evaluate(async (image: HTMLImageElement) => {
          await image.decode();
          return new URL(image.currentSrc).pathname;
        }),
      ).toBe(`/screenshots/${imageName}`);
      const start = hero.getByRole('link', { name: locale.start });
      await expect(start).toBeInViewport({ ratio: 1 });
      await expect(start).toHaveAttribute('href', '#get');
    }
    await page
      .locator('.features-hero')
      .getByRole('link', { name: locale.start })
      .press('Enter');
    await expect(page).toHaveURL(`${availableSite}${locale.path}#get`);
    await expect(page.locator('#get')).toBeFocused();
  });

  test(`${locale.path} presents value-led feature stories`, async ({
    page,
  }) => {
    await page.goto(locale.path);

    const heading = page.getByRole('heading', { level: 1 });
    await expect(heading).toHaveAccessibleName(locale.heading);
    await expect(page.locator('.feature-hero-highlights')).toHaveCount(0);
    await expect(
      page.locator('.features-hero').getByRole('link', { name: locale.start }),
    ).toHaveCount(0);
    await expect(
      heading.locator('[data-headline-variant="desktop"] > span'),
    ).toHaveText(locale.desktopLines);
    await expect(
      heading.locator('[data-headline-variant="mobile"] > span'),
    ).toHaveText(locale.mobileLines);
    await expect(
      page.getByRole('heading', { name: locale.sourcesHeading }),
    ).toBeVisible();
    await expect(page.locator('.feature-story')).toHaveCount(6);
    for (const navigationLabel of locale.navigationLabels) {
      await expect(
        page.getByRole('link', { name: navigationLabel, exact: true }),
      ).toBeVisible();
    }
    await expect(page.locator('.feature-source-node')).toHaveCount(3);
    await expect(page.locator('.feature-source-icon')).toHaveCount(3);
    await expect(page.locator('.feature-source-icon-server')).toHaveCount(2);
    await expect(page.locator('.feature-source-icon-folder')).toHaveCount(1);
    await expect(page.locator('.feature-source-connector > svg')).toHaveCount(
      1,
    );
    await expect(page.getByTestId('feature-product-preview')).toHaveCount(3);
    expect(
      await page
        .getByTestId('feature-product-preview')
        .locator('img')
        .evaluateAll((images) =>
          images.map((image) => image.getAttribute('src')),
        ),
    ).toEqual([
      '/screenshots/owlaria-library-macos.webp',
      '/screenshots/owlaria-series-macos.webp',
      '/screenshots/owlaria-viewer-macos-controls.webp',
    ]);
    await expect(page.locator('.feature-preview-toolbar')).toHaveCount(0);
    await expect(
      page.getByTestId('feature-product-preview').locator('figcaption'),
    ).toHaveCount(0);
    const viewerPreview = page.locator(
      '.feature-product-preview-reader[data-testid="feature-product-preview"]',
    );
    const viewerPreviewFrame = await viewerPreview.evaluate((element) => {
      const style = getComputedStyle(element);

      return {
        borderStyle: style.borderTopStyle,
        backgroundColor: style.backgroundColor,
        backgroundImage: style.backgroundImage,
        boxShadow: style.boxShadow,
      };
    });
    expect(viewerPreviewFrame).toEqual({
      borderStyle: 'none',
      backgroundColor: 'rgba(0, 0, 0, 0)',
      backgroundImage: 'none',
      boxShadow: 'none',
    });
    const seriesPreview = page.locator(
      '.feature-product-preview-cards[data-testid="feature-product-preview"]',
    );
    const seriesPreviewFrame = await seriesPreview.evaluate((element) => {
      const style = getComputedStyle(element);

      return {
        borderStyle: style.borderTopStyle,
        backgroundColor: style.backgroundColor,
        backgroundImage: style.backgroundImage,
        boxShadow: style.boxShadow,
      };
    });
    expect(seriesPreviewFrame).toEqual({
      borderStyle: 'none',
      backgroundColor: 'rgba(0, 0, 0, 0)',
      backgroundImage: 'none',
      boxShadow: 'none',
    });
    const screenshotFrameRadii = await page
      .getByTestId('feature-product-preview')
      .evaluateAll((previews) =>
        previews.map((preview) => ({
          className: preview.className,
          radius: Number.parseFloat(
            getComputedStyle(preview).borderTopLeftRadius,
          ),
        })),
      );
    expect(
      screenshotFrameRadii.every(({ radius }) => radius <= 12),
      `Screenshot frames use an excessive corner radius: ${JSON.stringify(screenshotFrameRadii)}`,
    ).toBe(true);
    await expect(page.locator('.feature-reader-mode-group')).toHaveCount(3);
    await expect(page.locator('#viewer .feature-story-grid > li')).toHaveCount(
      3,
    );
    await expect(page.locator('.feature-reader-mode-visual')).toHaveCount(0);
    const platformBadge = page
      .locator('.feature-story-grid .feature-platform-badges li')
      .first();
    await expect(platformBadge).toBeVisible();
    expect((await platformBadge.boundingBox())?.height).toBeLessThan(40);
    await expect(
      page.locator('.feature-reader-mode-heading').filter({
        has: page.locator('.feature-reader-mode-icon'),
      }),
    ).toHaveCount(3);
    await expect(
      page.locator('.feature-reader-mode-icon .lucide-infinity'),
    ).toHaveCount(1);
    await expect(page.locator('.feature-temporary-method-icon')).toHaveCount(3);
    await expect(page.locator('#organize .feature-card-icon')).toHaveCount(4);
    await expect(page.locator('#library .feature-card-icon')).toHaveCount(5);
    await expect(page.locator('#statistics .feature-card-icon')).toHaveCount(3);
    await expect(page.locator('#settings .feature-card-icon')).toHaveCount(2);
    await expect(page.locator('#organize .feature-card-icon svg')).toHaveClass([
      /lucide-search/,
      /lucide-scan-text/,
      /lucide-route/,
      /lucide-folder-tree/,
    ]);
    await expect(page.locator('#library .feature-card-icon svg')).toHaveClass([
      /lucide-library-big/,
      /lucide-folder-plus/,
      /lucide-image/,
      /lucide-lock-keyhole/,
      /lucide-clock-3/,
    ]);
    await expect(
      page.locator('#statistics .feature-card-icon svg'),
    ).toHaveClass([
      /lucide-chart-no-axes-column-increasing/,
      /lucide-clock-3/,
      /lucide-tag/,
    ]);
    await expect(page.locator('#settings .feature-card-icon svg')).toHaveClass([
      /lucide-sliders-horizontal/,
      /lucide-keyboard/,
    ]);
    await expect(page.locator('.feature-format-row')).toHaveCount(2);
    await expect(
      page.locator('.feature-archive-formats .feature-format-badge-lock'),
    ).toHaveCount(0);
    await expect(page.locator('.feature-password-formats')).toHaveCount(0);
    await expect(
      page.locator(
        '.feature-archive-formats .feature-format-values > .feature-format-badges + .feature-format-support-note',
      ),
    ).toHaveCount(1);
    await expect(page.locator('.feature-image-formats')).not.toHaveAttribute(
      'open',
    );
    await expect(
      page.locator('.feature-image-formats .feature-format-badge'),
    ).toHaveCount(7);
    const imageFormatHeading = page.locator(
      '.feature-image-formats .feature-format-heading h3',
    );
    await expect(imageFormatHeading).toHaveAccessibleName(
      locale.imageFormatLabelPhrases.join(locale.imageFormatLabelSeparator),
    );
    await expect(
      imageFormatHeading.locator('[data-semantic-phrase]'),
    ).toHaveText(locale.imageFormatLabelPhrases);
    expect(
      await imageFormatHeading
        .locator('[data-semantic-phrase]')
        .evaluateAll((phrases) =>
          phrases.every(
            (phrase) => getComputedStyle(phrase).whiteSpace === 'nowrap',
          ),
        ),
    ).toBe(true);
    await expect(
      page.locator('.feature-image-formats .feature-format-badges-secondary'),
    ).toHaveCount(0);
    await expect(
      page.locator('.feature-temporary-method-heading').filter({
        has: page.locator('.feature-temporary-method-icon'),
      }),
    ).toHaveCount(3);
    await expect(
      page.locator('.feature-card-heading').filter({
        has: page.locator('.feature-card-icon'),
      }),
    ).toHaveCount(17);
    const temporaryViewer = page.locator('#viewer .feature-temporary-viewer');
    await expect(temporaryViewer).toBeVisible();
    await expect(
      temporaryViewer.getByRole('heading', {
        name: locale.temporaryViewerHeading,
      }),
    ).toBeVisible();
    await expect(
      temporaryViewer.getByText(locale.temporaryViewerBody, { exact: false }),
    ).toBeVisible();
    await expect(
      temporaryViewer.locator('.feature-temporary-viewer-methods h4'),
    ).toHaveText(locale.temporaryViewerMethods);
    await expect(
      temporaryViewer.locator('.feature-temporary-file-stack > span'),
    ).toHaveText(['CBZ', 'RAR', 'ZIP']);
    await expect(
      temporaryViewer.getByText(locale.temporaryViewerFinderBody, {
        exact: true,
      }),
    ).toBeVisible();
    await expect(
      temporaryViewer.locator('.feature-temporary-viewer-formats'),
    ).toHaveCount(0);
    await expect(
      temporaryViewer.locator('.feature-platform-badges'),
    ).toContainText(locale.macOnly);
    await expect(
      page.locator('#settings .feature-story-grid .feature-platform-badges'),
    ).toContainText(locale.macOnly);
    for (const feature of locale.implementationBackedFeatures) {
      await expect(
        page.getByRole('heading', { name: feature, exact: true }),
      ).toBeVisible();
    }
    const archiveFormats = page
      .locator('.feature-format-panel > section')
      .first();
    await expect(
      archiveFormats.getByText('ZIP', { exact: true }),
    ).toBeVisible();
    await expect(
      archiveFormats.getByText('CBZ', { exact: true }),
    ).toBeVisible();
    await expect(page.getByText('Windows', { exact: true })).toBeVisible();
    await expect(page.getByText('Android', { exact: true })).toBeVisible();
    await expect(
      page.getByText(locale.freeNote, { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: locale.environmentHeading }),
    ).toBeVisible();
    await expect(
      page.locator('.feature-environment-section .section-heading > p').last(),
    ).toHaveText(locale.environmentBody);
    await expect(page.locator('.feature-environment-panel')).toContainText(
      locale.environmentSupport,
    );
    await expect(page.locator('.feature-environment-panel > span')).toHaveCount(
      0,
    );
    for (const action of locale.actions) {
      await expect(
        page.getByRole('link', { name: action.name }),
      ).toHaveAttribute('href', action.href);
    }
    await expect(page.getByTestId('header-locale-switch')).toHaveAttribute(
      'href',
      locale.languageHref,
    );
    await expect(page.getByTestId('header-locale-switch')).toHaveText(
      locale.language,
    );
    await page.setViewportSize({ width: 390, height: 844 });
    const mobileLines = heading.locator(
      '[data-headline-variant="mobile"] > span',
    );
    await expect(mobileLines.first()).toBeVisible();
    expect(
      await mobileLines.evaluateAll((lines) =>
        lines.every(
          (line) =>
            line.scrollWidth <= line.clientWidth &&
            line.getBoundingClientRect().height <=
              Number.parseFloat(getComputedStyle(line).lineHeight) + 1,
        ),
      ),
    ).toBe(true);
  });
}

test('feature stories remain usable without JavaScript', async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/features/');

  await expect(
    page.getByRole('heading', {
      name: 'Find it. Group it. Get reading.',
    }),
  ).toBeVisible();
  const viewerLink = page.getByRole('link', { name: 'Viewer', exact: true });
  await expect(viewerLink).toHaveAttribute('href', '#viewer');
  await viewerLink.click();
  await expect(page).toHaveURL(/#viewer$/);
  await context.close();
});

test('Japanese feature headings use intentional phrase breaks', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1332, height: 900 });
  await page.goto('/ja/features/');

  for (const { name, lines } of [
    {
      name: 'フォルダを統合。元のフォルダは汚さない。',
      lines: ['フォルダを統合。', '元のフォルダは', '汚さない。'],
    },
    {
      name: '何千冊の中から、読みたい一冊へ。',
      lines: ['何千冊の中から、', '読みたい一冊へ。'],
    },
    {
      name: 'シリーズも、表紙も、読んだ位置も。',
      lines: ['シリーズも、表紙も、', '読んだ位置も。'],
    },
    {
      name: '読み込みも、読み方も、快適に。',
      lines: ['読み込みも、', '読み方も、快適に。'],
    },
    {
      name: '読書の積み重ねを、ひと目で。',
      lines: ['読書の積み重ねを、', 'ひと目で。'],
    },
    {
      name: '見た目も、操作も、自分に合わせる。',
      lines: ['見た目も、操作も、', '自分に合わせる。'],
    },
  ]) {
    await expect(
      page
        .getByRole('heading', { name })
        .locator('[data-headline-variant="desktop"] > span'),
    ).toHaveText(lines);
  }

  await page.setViewportSize({ width: 1098, height: 862 });
  const formatsHeading = page.getByRole('heading', {
    name: 'コミックでよく使われる形式に対応。',
  });
  await expect(formatsHeading.locator('[data-semantic-phrase]')).toHaveText([
    'コミックでよく使われる',
    '形式に対応。',
  ]);
  expect(
    await formatsHeading
      .locator('[data-semantic-phrase]')
      .evaluateAll((phrases) =>
        phrases.every(
          (phrase) =>
            getComputedStyle(phrase).whiteSpace === 'nowrap' &&
            phrase.getClientRects().length === 1,
        ),
      ),
  ).toBe(true);

  await page.setViewportSize({ width: 390, height: 844 });
  const mobileLines = page.locator(
    '.feature-story-heading [data-headline-variant="mobile"] > span',
  );
  expect(
    await mobileLines.evaluateAll((lines) =>
      lines.every((line) => line.scrollWidth <= line.clientWidth),
    ),
  ).toBe(true);
});

test('Japanese feature page keeps supporting copy concise', async ({
  page,
}) => {
  await page.goto('/ja/features/');

  await expect(page.locator('main > .closing-section')).toHaveCount(0);

  const cardBodyLengths = await page
    .locator('.feature-story-grid p')
    .evaluateAll((paragraphs) =>
      paragraphs.map((paragraph) => paragraph.textContent?.length ?? 0),
    );
  expect(Math.max(...cardBodyLengths)).toBeLessThanOrEqual(45);

  const sectionBodyLengths = await page
    .locator('.feature-story-body')
    .evaluateAll((paragraphs) =>
      paragraphs.map((paragraph) => paragraph.textContent?.length ?? 0),
    );
  expect(Math.max(...sectionBodyLengths)).toBeLessThanOrEqual(45);

  const temporaryViewerBody = await page
    .locator('.feature-temporary-viewer-intro .feature-story-body')
    .textContent();
  expect(temporaryViewerBody?.length ?? 0).toBeLessThanOrEqual(45);
});

test('Japanese source introduction stays on one line at desktop width', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1098, height: 862 });
  await page.goto('/ja/features/');

  const lineCount = await page
    .locator('#sources .feature-story-body')
    .evaluate((paragraph) => {
      const range = document.createRange();
      range.selectNodeContents(paragraph);
      return range.getClientRects().length;
    });

  expect(lineCount).toBe(1);
});

test('feature page is responsive without overlap or horizontal overflow', async ({
  page,
}) => {
  for (const pathname of ['/features/', '/ja/features/']) {
    for (const viewport of [
      { width: 390, height: 844, columns: 1, jumpColumns: 2 },
      { width: 768, height: 1024, columns: 1, jumpColumns: 2 },
      { width: 800, height: 1024, columns: 1, jumpColumns: 3 },
      { width: 805, height: 1024, columns: 1, jumpColumns: 3 },
      { width: 817, height: 1024, columns: 1, jumpColumns: 3 },
      { width: 820, height: 1024, columns: 1, jumpColumns: 3 },
      { width: 1024, height: 900, columns: 1, jumpColumns: 6 },
      { width: 1075, height: 900, columns: 1, jumpColumns: 6 },
      { width: 1150, height: 900, columns: 1, jumpColumns: 6 },
      { width: 1200, height: 900, columns: 1, jumpColumns: 6 },
      { width: 1280, height: 900, columns: 2, jumpColumns: 6 },
      { width: 1440, height: 1000, columns: 2, jumpColumns: 6 },
      { width: 1451, height: 900, columns: 2, jumpColumns: 6 },
    ]) {
      await page.setViewportSize(viewport);
      await page.goto(pathname);
      await page.evaluate(() => document.fonts.ready);

      const pageWidth = await page.evaluate(() => ({
        clientWidth: document.documentElement.clientWidth,
        scrollWidth: document.documentElement.scrollWidth,
      }));
      expect(
        pageWidth.scrollWidth,
        `${pathname} overflowed at ${viewport.width}px: ${JSON.stringify(pageWidth)}`,
      ).toBeLessThanOrEqual(pageWidth.clientWidth);

      const formatRowMetrics = await page
        .locator('.feature-format-row')
        .evaluateAll((rows) =>
          rows.map((row) => {
            const heading = row.querySelector('.feature-format-heading h3');
            const badges = row.querySelector('.feature-format-badges');
            const headingRange = document.createRange();
            if (heading) headingRange.selectNodeContents(heading);
            const headingBox = heading
              ? headingRange.getBoundingClientRect()
              : null;
            const badgesBox = badges?.getBoundingClientRect();

            return {
              headingRight: headingBox?.right ?? null,
              badgesLeft: badgesBox?.left ?? null,
              overlaps:
                headingBox && badgesBox
                  ? !(
                      headingBox.right <= badgesBox.left ||
                      badgesBox.right <= headingBox.left ||
                      headingBox.bottom <= badgesBox.top ||
                      badgesBox.bottom <= headingBox.top
                    )
                  : true,
            };
          }),
        );
      expect(
        formatRowMetrics.every(({ overlaps }) => !overlaps),
        `${pathname} format row overlapped at ${viewport.width}px: ${JSON.stringify(formatRowMetrics)}`,
      ).toBe(true);

      const heroLineMetrics = await page
        .locator('.features-hero h1')
        .evaluate((heroHeading) => {
          const heroBox = heroHeading.getBoundingClientRect();
          const lines = [
            ...heroHeading.querySelectorAll<HTMLElement>(
              ':scope > span > span',
            ),
          ].filter(
            (line) => getComputedStyle(line.parentElement!).display !== 'none',
          );

          return lines.map((line) => {
            const box = line.getBoundingClientRect();
            return {
              text: line.textContent?.trim() ?? '',
              clientWidth: line.clientWidth,
              scrollWidth: line.scrollWidth,
              right: Math.round(box.right * 100) / 100,
              heroRight: Math.round(heroBox.right * 100) / 100,
              fits:
                line.scrollWidth <= line.clientWidth &&
                box.right <= heroBox.right + 1,
            };
          });
        });
      expect(
        heroLineMetrics.every(({ fits }) => fits),
        `${pathname} hero lines did not fit at ${viewport.width}px: ${JSON.stringify(heroLineMetrics)}`,
      ).toBe(true);

      const jumpColumns = await page
        .locator('.feature-jump-nav ul')
        .evaluate(
          (navigation) =>
            getComputedStyle(navigation)
              .gridTemplateColumns.split(' ')
              .filter(Boolean).length,
        );
      expect(jumpColumns).toBe(viewport.jumpColumns);

      const sourceCardColumns = await page
        .locator('.feature-story-sources .feature-story-grid')
        .evaluate(
          (grid) =>
            getComputedStyle(grid)
              .gridTemplateColumns.split(' ')
              .filter(Boolean).length,
        );
      expect(sourceCardColumns).toBe(viewport.width <= 768 ? 1 : 2);

      if (viewport.width === 390) {
        const heroHeadingBox = await page
          .locator('.features-hero h1')
          .boundingBox();
        expect(heroHeadingBox).not.toBeNull();
        expect(heroHeadingBox!.x).toBeGreaterThanOrEqual(20);
        expect(
          viewport.width - (heroHeadingBox!.x + heroHeadingBox!.width),
        ).toBeGreaterThanOrEqual(20);
        await expect(
          page.locator('.feature-archive-formats .feature-format-badges'),
        ).toHaveCSS('display', 'flex');
        const temporaryDiagramColumns = await page
          .locator('.feature-temporary-viewer-diagram')
          .evaluate(
            (diagram) =>
              getComputedStyle(diagram)
                .gridTemplateColumns.split(' ')
                .filter(Boolean).length,
          );
        expect(temporaryDiagramColumns).toBe(1);
      }

      const storyColumns = await page
        .locator('.feature-story-layout')
        .evaluateAll((layouts) =>
          layouts.map(
            (layout) =>
              getComputedStyle(layout)
                .gridTemplateColumns.split(' ')
                .filter(Boolean).length,
          ),
        );
      expect(storyColumns.every((count) => count === viewport.columns)).toBe(
        true,
      );

      if (viewport.columns === 2) {
        for (const { name, storySelector, visualSelector } of [
          {
            name: 'source',
            storySelector: '.feature-story-sources',
            visualSelector: '.feature-source-diagram',
          },
          {
            name: 'organize',
            storySelector: '.feature-story-preview',
            visualSelector: '[data-testid="feature-product-preview"]',
          },
          {
            name: 'library',
            storySelector: '#library',
            visualSelector: '[data-testid="feature-product-preview"]',
          },
          {
            name: 'viewer',
            storySelector: '.feature-story-reader',
            visualSelector: '[data-testid="feature-product-preview"]',
          },
        ]) {
          const headlineMetrics = await page
            .locator(storySelector)
            .evaluate((story, visualSelector) => {
              const visual = story.querySelector(visualSelector);
              const visualBox = visual?.getBoundingClientRect();
              const lines = [
                ...story.querySelectorAll<HTMLElement>(
                  '.feature-story-heading .headline-lines > span',
                ),
              ].filter(
                (line) =>
                  getComputedStyle(line.parentElement!).display !== 'none',
              );

              return lines.map((line) => {
                const range = document.createRange();
                range.selectNodeContents(line);
                const textBox = range.getBoundingClientRect();

                return {
                  text: line.textContent?.trim() ?? '',
                  right: Math.round(textBox.right * 100) / 100,
                  left: Math.round(textBox.left * 100) / 100,
                  visualLeft: visualBox
                    ? Math.round(visualBox.left * 100) / 100
                    : null,
                  visualRight: visualBox
                    ? Math.round(visualBox.right * 100) / 100
                    : null,
                  fits: visualBox
                    ? textBox.right <= visualBox.left ||
                      textBox.left >= visualBox.right
                    : false,
                };
              });
            }, visualSelector);
          expect(
            headlineMetrics.every(({ fits }) => fits),
            `${pathname} ${name} headline overlapped its visual at ${viewport.width}px: ${JSON.stringify(headlineMetrics)}`,
          ).toBe(true);
        }
      }

      if (viewport.columns === 1) {
        for (const story of await page
          .locator(
            '.feature-story:has([data-testid="feature-product-preview"])',
          )
          .all()) {
          const headingBox = await story
            .locator('.feature-story-heading')
            .boundingBox();
          const previewBox = await story
            .getByTestId('feature-product-preview')
            .boundingBox();

          expect(headingBox).not.toBeNull();
          expect(previewBox).not.toBeNull();
          expect(previewBox!.y).toBeGreaterThanOrEqual(
            headingBox!.y + headingBox!.height,
          );
        }
      } else {
        const libraryStory = page.locator('.feature-story-preview');
        const libraryHeadingBox = await libraryStory
          .locator('.feature-story-heading')
          .boundingBox();
        const libraryPreviewBox = await libraryStory
          .getByTestId('feature-product-preview')
          .boundingBox();
        expect(libraryHeadingBox).not.toBeNull();
        expect(libraryPreviewBox).not.toBeNull();
        expect(libraryPreviewBox!.x).toBeLessThan(libraryHeadingBox!.x);
      }
    }
  }
});
