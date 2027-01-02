import { expect, test } from '@playwright/test';

for (const locale of [
  {
    path: '/',
    heading: 'Your folders. Your bookshelf.',
    lines: ['Your folders.', 'Your bookshelf.'],
    featureHeading: 'One shelf for every series.',
    capabilityHeading: 'More than a folder browser.',
    screenshotHeading: 'When you read, nothing gets in the way.',
    compatibilityHeading: 'Open the files you already have.',
    heroActions: [
      { name: 'Explore features', href: '/features/' },
      { name: 'Compare plans', href: '/plans/' },
    ],
    featureAction: 'Explore every feature',
    featureHref: '/features/',
    platformHeading: 'Supported devices',
    heroFreeNote: 'Free: 1 library · 100 books',
    heroPreviewLabels: [
      'Mac library screenshot',
      'iPhone library screenshot',
      'Library on the iPhone Duo cover display in portrait orientation',
    ],
    freeNote: 'Free for 1 library and up to 100 books',
    purchaseNote: [
      'Owlaria Plus is a one-time purchase per operating system.',
      'It removes the library and book limits.',
      'Check the App Store price shown in the app.',
    ],
    platformNames: ['Owlaria for Mac', 'Owlaria for iPhone'],
    futureLabel: 'Also planned',
    comingSoon: 'Coming soon',
  },
  {
    path: '/ja/',
    heading: 'フォルダのまま、自分の本棚へ。',
    lines: ['フォルダのまま、', '自分の本棚へ。'],
    featureHeading: '別々の場所にある巻も、ひとつのシリーズに。',
    capabilityHeading: 'フォルダを超えて、見つかる本棚へ。',
    screenshotHeading: '読むときは、作品だけに集中。',
    compatibilityHeading: 'いつものファイルを、そのまま開ける。',
    heroActions: [
      { name: '機能を見る', href: '/ja/features/' },
      { name: 'プランを比較する', href: '/ja/plans/' },
    ],
    featureAction: 'すべての機能を見る',
    featureHref: '/ja/features/',
    platformHeading: '対応端末',
    heroFreeNote: '無料：1ライブラリ・100冊まで',
    heroPreviewLabels: [
      'Mac版ライブラリ画面',
      'iPhone版ライブラリ画面',
      'iPhone Duoの外画面に縦向きで表示したライブラリ',
    ],
    freeNote: '1ライブラリ・100冊まで無料',
    purchaseNote: [
      'Owlaria PlusはOSごとの買い切りです。',
      'ライブラリ数と冊数の上限を解除できます。',
      '価格はアプリ内のApp Store表示をご確認ください。',
    ],
    platformNames: ['Owlaria for Mac', 'Owlaria for iPhone'],
    futureLabel: '今後登場予定',
    comingSoon: '近日公開',
  },
] as const) {
  test(`${locale.path} shows the iPhone Duo comparison only on the homepage`, async ({
    page,
  }) => {
    await page.goto(`${locale.path}#duo`);
    const section = page.getByRole('region', { name: /iPhone Duo/ });
    await expect(section).toHaveAttribute('id', 'duo');
    const comparisonName =
      locale.path === '/'
        ? /two-page spread.*single page/i
        : /見開き.*単ページ/;
    await expect(section.getByRole('heading', { level: 2 })).toBeInViewport();
    await expect(
      section.getByRole('img', { name: comparisonName }),
    ).toBeInViewport();
    await expect(section).toContainText(
      locale.path === '/' ? 'Illustration of the two layouts' : '表示イメージ',
    );
    await expect(section).not.toContainText(
      /continuous scroll|連続スクロール/i,
    );
    await expect(page.getByRole('link', { name: /iPhone Duo/ })).toHaveCount(0);

    await page.goto(locale.featureHref);
    await expect(page.getByRole('heading', { name: /iPhone Duo/ })).toHaveCount(
      0,
    );
    await expect(page.getByRole('img', { name: comparisonName })).toHaveCount(
      0,
    );
  });

  test(`${locale.path} presents the localized product value`, async ({
    page,
  }) => {
    await page.goto(locale.path);
    const heading = page.getByRole('heading', { level: 1 });
    await expect(heading).toHaveAccessibleName(locale.heading);
    await expect(heading.locator('span')).toHaveText(locale.lines);
    const heroPreview = page.getByTestId('hero-product-preview');
    await expect(heroPreview).toBeVisible();
    for (const [index, label] of locale.heroPreviewLabels.entries()) {
      await expect(heroPreview.locator('img').nth(index)).toHaveAttribute(
        'alt',
        label,
      );
    }
    await expect(heroPreview.locator('figcaption')).toHaveCount(0);
    await expect(
      heroPreview.locator('.hero-preview-desktop img'),
    ).toHaveAttribute('src', '/screenshots/owlaria-library-macos.webp');
    await expect(
      heroPreview.locator('.hero-preview-mobile img'),
    ).toHaveAttribute('src', '/screenshots/owlaria-library-ios.webp');
    const duoImage = heroPreview.locator('.hero-preview-duo img');
    await expect(duoImage).toHaveAttribute(
      'src',
      `/screenshots/owlaria-library-duo-cover-${locale.path === '/' ? 'en' : 'ja'}.webp`,
    );
    await expect(duoImage).toHaveJSProperty('naturalWidth', 699);
    for (const action of locale.heroActions) {
      await expect(
        page.locator('.hero-actions').getByRole('link', { name: action.name }),
      ).toHaveAttribute('href', action.href);
    }
    await expect(page.locator('.product-story-section')).toHaveCount(0);
    const heroCopy = page.locator('.hero-copy');
    await expect(heroCopy).toHaveCSS('opacity', '1');
    await expect(heroCopy).toHaveCSS('transform', 'none');
    const desktopPreviewBox = await heroPreview
      .locator('.hero-preview-desktop')
      .boundingBox();
    const desktopPreviewImageBox = await heroPreview
      .locator('.hero-preview-desktop img')
      .boundingBox();
    const mobilePreviewBox = await heroPreview
      .locator('.hero-preview-mobile')
      .boundingBox();
    expect(desktopPreviewBox).not.toBeNull();
    expect(desktopPreviewImageBox).not.toBeNull();
    expect(mobilePreviewBox).not.toBeNull();
    expect(
      Math.abs(desktopPreviewImageBox!.x - (desktopPreviewBox!.x + 1)),
    ).toBeLessThanOrEqual(1.5);
    expect(
      Math.abs(desktopPreviewImageBox!.y - (desktopPreviewBox!.y + 1)),
    ).toBeLessThanOrEqual(1.5);
    expect(
      Math.abs(
        desktopPreviewImageBox!.x +
          desktopPreviewImageBox!.width -
          (desktopPreviewBox!.x + desktopPreviewBox!.width - 1),
      ),
    ).toBeLessThanOrEqual(1.5);
    expect(
      Math.abs(
        desktopPreviewImageBox!.y +
          desktopPreviewImageBox!.height -
          (desktopPreviewBox!.y + desktopPreviewBox!.height - 1),
      ),
    ).toBeLessThanOrEqual(1.5);
    const desktopPreviewAspectRatios = await heroPreview
      .locator('.hero-preview-desktop')
      .evaluate((frame) => {
        const image = frame.querySelector('img');
        const frameBox = frame.getBoundingClientRect();

        return {
          frame: frameBox.width / frameBox.height,
          image: image!.naturalWidth / image!.naturalHeight,
        };
      });
    expect(desktopPreviewAspectRatios.frame).toBeCloseTo(
      desktopPreviewAspectRatios.image,
      2,
    );
    const desktopPreviewImageRatio = await heroPreview
      .locator('.hero-preview-desktop img')
      .evaluate(
        (image: HTMLImageElement) => image.naturalWidth / image.naturalHeight,
      );
    expect(desktopPreviewBox!.width / desktopPreviewBox!.height).toBeCloseTo(
      desktopPreviewImageRatio,
      2,
    );
    expect(desktopPreviewBox!.width).toBeGreaterThan(
      mobilePreviewBox!.width * 2,
    );
    expect(mobilePreviewBox!.x).toBeLessThan(
      desktopPreviewBox!.x + desktopPreviewBox!.width,
    );
    await expect(
      page.getByTestId('app-screenshot-slot').locator('img:visible'),
    ).toHaveAttribute('src', '/screenshots/owlaria-viewer-macos-clean.webp');
    await expect(page.locator('.app-preview-chrome')).toHaveCount(0);
    await expect(page.locator('.app-preview-caption')).toHaveCount(0);
    const appPreviewFrame = await page
      .getByTestId('app-screenshot-slot')
      .evaluate((element) => {
        const style = getComputedStyle(element);

        return {
          borderStyle: style.borderTopStyle,
          backgroundColor: style.backgroundColor,
          backgroundImage: style.backgroundImage,
          boxShadow: style.boxShadow,
        };
      });
    expect(appPreviewFrame).toEqual({
      borderStyle: 'none',
      backgroundColor: 'rgba(0, 0, 0, 0)',
      backgroundImage: 'none',
      boxShadow: 'none',
    });
    const screenshotFrameRadii = await page
      .locator('.hero-preview-desktop, [data-testid="app-screenshot-slot"]')
      .evaluateAll((frames) =>
        frames.map((frame) => ({
          className: frame.className,
          radius: Number.parseFloat(
            getComputedStyle(frame).borderTopLeftRadius,
          ),
        })),
      );
    expect(
      screenshotFrameRadii.every(({ radius }) => radius <= 12),
      `Screenshot frames use an excessive corner radius: ${JSON.stringify(screenshotFrameRadii)}`,
    ).toBe(true);
    const appPreview = page.getByTestId('app-screenshot-slot');
    await appPreview.scrollIntoViewIfNeeded();
    await expect
      .poll(() =>
        appPreview
          .locator('img:visible')
          .evaluate((image: HTMLImageElement) => image.naturalWidth),
      )
      .toBeGreaterThan(0);
    const appPreviewAspectRatios = await appPreview.evaluate((frame) => {
      const image = frame.querySelector('img');
      const frameBox = frame.getBoundingClientRect();

      return {
        frame: frameBox.width / frameBox.height,
        image: image!.naturalWidth / image!.naturalHeight,
      };
    });
    expect(appPreviewAspectRatios.frame).toBeCloseTo(
      appPreviewAspectRatios.image,
      2,
    );
    const reading = page.getByRole('radio', {
      name: locale.path === '/' ? 'Reading view' : '読書画面',
    });
    const controls = page.getByRole('radio', {
      name: locale.path === '/' ? 'Reader controls' : '操作画面',
    });
    await reading.focus();
    await page.keyboard.press('ArrowRight');
    await expect(controls).toBeChecked();
    await expect(appPreview.locator('img:visible')).toHaveAttribute(
      'src',
      '/screenshots/owlaria-viewer-macos-controls.webp',
    );
    await reading.check();
    await expect(appPreview.locator('img:visible')).toHaveAttribute(
      'src',
      '/screenshots/owlaria-viewer-macos-clean.webp',
    );
    await expect(page.locator('.shelf-series')).toBeVisible();
    await expect(
      page.getByRole('heading', { name: locale.platformHeading }),
    ).toBeVisible();
    await expect(
      page.locator(
        '[data-testid="platform-macos"] [data-platform-icon="macos"]',
      ),
    ).toBeVisible();
    await expect(
      page.locator('[data-testid="platform-ios"] [data-platform-icon="ios"]'),
    ).toBeVisible();
    await expect(page.locator('.platform-symbol')).toHaveText(['', '']);
    await expect(page.locator('.platform-card h3')).toHaveText(
      locale.platformNames,
    );
    await expect(page.locator('.hero-availability')).toHaveCount(0);
    await expect(page.locator('.hero-platforms')).toContainText('Mac');
    await expect(page.locator('.hero-platforms')).toContainText('iPhone');
    await expect(page.locator('.hero-free-note')).toHaveText(
      locale.heroFreeNote,
    );
    await expect(page.locator('header a[href="#get"]')).toHaveCount(0);
    await expect(page.locator('.platform-roadmap')).toContainText(
      locale.futureLabel,
    );
    await expect(page.locator('.platform-roadmap li')).toHaveText([
      'Windows',
      'Android',
    ]);
    await expect(page.locator('#get .free-note strong')).toHaveText(
      locale.freeNote,
    );
    await expect(page.locator('#get .purchase-note span')).toHaveText(
      locale.purchaseNote,
    );
    const freeNoteBox = (await page.locator('#get .free-note').boundingBox())!;
    const gridBox = (await page.locator('#get .platform-grid').boundingBox())!;
    const purchaseNoteBox = (await page
      .locator('#get .purchase-note')
      .boundingBox())!;
    expect(freeNoteBox.y + freeNoteBox.height).toBeLessThan(gridBox.y);
    expect(gridBox.y + gridBox.height).toBeLessThan(purchaseNoteBox.y);
    await expect(page.locator('main > .closing-section')).toHaveCount(0);
    const featureSection = page
      .getByRole('heading', { name: locale.featureHeading })
      .locator('..');
    const capabilitySection = page
      .getByRole('heading', { name: locale.capabilityHeading })
      .locator('..');
    const screenshotSection = page
      .getByRole('heading', { name: locale.screenshotHeading })
      .locator('..');
    const compatibilitySection = page
      .getByRole('heading', { name: locale.compatibilityHeading })
      .locator('..');
    const featureBox = await featureSection.boundingBox();
    const screenshotBox = await screenshotSection.boundingBox();
    const compatibilityBox = await compatibilitySection.boundingBox();
    const capabilityBox = await capabilitySection.boundingBox();
    expect(featureBox?.y).toBeLessThan(screenshotBox?.y ?? 0);
    expect(screenshotBox?.y).toBeLessThan(compatibilityBox?.y ?? 0);
    expect(compatibilityBox?.y).toBeLessThan(capabilityBox?.y ?? 0);
    await expect(page.getByTestId('app-screenshot-slot')).toBeVisible();
    await expect(
      page.getByTestId('format-list').getByRole('listitem'),
    ).toHaveText(['ZIP', 'CBZ', 'RAR', 'CBR', '7Z', 'CB7', 'LZH', 'PDF']);
    for (const badge of await page
      .getByTestId('format-list')
      .getByRole('listitem')
      .all()) {
      expect((await badge.boundingBox())?.height).toBeLessThanOrEqual(36);
    }
    await expect(compatibilitySection.locator('p:not(.eyebrow)')).toHaveCount(
      1,
    );
    await expect(page.locator('.password-symbol svg')).toBeVisible();
    await expect(page.locator('.password-symbol')).toHaveText('');
    expect(
      (await page.locator('.password-support').boundingBox())?.height,
    ).toBeLessThanOrEqual(64);
    expect(
      (await page.locator('.password-symbol').boundingBox())?.width,
    ).toBeLessThanOrEqual(36);
    await expect(
      page.getByRole('link', { name: locale.featureAction }),
    ).toHaveAttribute('href', locale.featureHref);
    await expect(page.locator('.capability-body > p')).toHaveCount(2);
    await expect(page.locator('.capability-icon')).toHaveCount(4);
    await expect(page.locator('.capability-icon svg')).toHaveCount(4);
    for (const card of await page.locator('.capability-grid > li').all()) {
      const cardStyle = await card.evaluate((element) => {
        const style = getComputedStyle(element);
        return {
          borderRadius: Number.parseFloat(style.borderTopLeftRadius),
          rightBorder: style.borderRightStyle,
        };
      });
      expect(cardStyle.borderRadius).toBeGreaterThan(0);
      expect(cardStyle.rightBorder).toBe('solid');
    }

    await expect(page.locator('.preview-artwork')).toHaveCount(0);

    for (const id of ['macos', 'ios']) {
      const card = page.getByTestId(`platform-${id}`);
      await expect(card).toContainText(locale.comingSoon);
      await expect(card.getByRole('link')).toHaveCount(0);
    }

    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.locator('.hero-preview-desktop')).toBeHidden();
    await expect(page.locator('.shelf-series')).toBeVisible();
    const lines = heading.locator('span');
    expect(
      await lines.evaluateAll((elements) =>
        elements.every(
          (el) =>
            el.scrollWidth <= el.clientWidth &&
            el.getBoundingClientRect().height <
              parseFloat(getComputedStyle(el).lineHeight) * 1.3,
        ),
      ),
    ).toBe(true);
  });
}

test('English hero typography leaves room for descenders', async ({ page }) => {
  await page.goto('/');

  const metrics = await page.locator('.hero-copy h1').evaluate((element) => {
    const style = getComputedStyle(element);
    return {
      lineHeightRatio:
        Number.parseFloat(style.lineHeight) / Number.parseFloat(style.fontSize),
      paddingBottom: Number.parseFloat(style.paddingBottom),
      overflow: style.overflow,
    };
  });

  expect(metrics.lineHeightRatio).toBeGreaterThanOrEqual(0.96);
  expect(metrics.paddingBottom).toBeGreaterThan(0);
  expect(metrics.overflow).toBe('visible');
});

test('mobile product preview stays below the hero heading', async ({
  page,
}) => {
  await page.setViewportSize({ width: 429, height: 862 });
  await page.goto('/ja/');

  const headingBox = await page.locator('.hero-copy h1').boundingBox();
  const mobilePreviewBox = await page
    .locator('.hero-preview-mobile')
    .boundingBox();

  expect(headingBox).not.toBeNull();
  expect(mobilePreviewBox).not.toBeNull();
  expect(mobilePreviewBox!.y).toBeGreaterThanOrEqual(
    headingBox!.y + headingBox!.height + 24,
  );
});

test('Japanese marketing headings wrap on phrase boundaries', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1332, height: 900 });
  await page.goto('/ja/');

  const heading = page.getByRole('heading', {
    name: 'フォルダを超えて、見つかる本棚へ。',
  });
  await expect(
    heading.locator('[data-headline-variant="desktop"] > span'),
  ).toHaveText(['フォルダを超えて、', '見つかる本棚へ。']);
});

test('homepage remains usable without JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/');
  await expect(
    page.getByRole('heading', {
      name: 'Your folders. Your bookshelf.',
    }),
  ).toBeVisible();
  await expect(
    page.getByRole('heading', {
      name: 'One shelf for every series.',
      exact: true,
    }),
  ).toBeVisible();
  await context.close();
});

test('homepage uses responsive content grids', async ({ page }) => {
  for (const viewport of [
    {
      width: 390,
      height: 844,
      featureColumns: 1,
      capabilityColumns: 1,
      platformColumns: 1,
      compatibilityColumns: 1,
    },
    {
      width: 829,
      height: 862,
      featureColumns: 1,
      capabilityColumns: 2,
      platformColumns: 2,
      compatibilityColumns: 1,
    },
    {
      width: 1440,
      height: 1000,
      featureColumns: 2,
      capabilityColumns: 4,
      platformColumns: 2,
      compatibilityColumns: 2,
    },
  ]) {
    await page.setViewportSize(viewport);
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);

    const overflow = await page.evaluate(() => {
      const viewportWidth = document.documentElement.clientWidth;
      const elements = Array.from(document.querySelectorAll('body *'))
        .map((element) => {
          const rect = element.getBoundingClientRect();
          return {
            selector: [
              element.tagName.toLowerCase(),
              ...Array.from(element.classList).map((name) => `.${name}`),
            ].join(''),
            left: Math.round(rect.left * 100) / 100,
            right: Math.round(rect.right * 100) / 100,
            scrollWidth: element.scrollWidth,
            clientWidth: element.clientWidth,
          };
        })
        .filter(
          ({ left, right }) => left < -0.5 || right > viewportWidth + 0.5,
        );

      return {
        viewportWidth,
        pageScrollWidth: document.documentElement.scrollWidth,
        elements,
      };
    });

    expect(
      overflow.pageScrollWidth,
      `Horizontal overflow at ${viewport.width}px: ${JSON.stringify(overflow)}`,
    ).toBeLessThanOrEqual(overflow.viewportWidth);

    for (const [selector, expectedColumns] of [
      ['.feature-section', viewport.featureColumns],
      ['.capability-grid', viewport.capabilityColumns],
      ['.platform-grid', viewport.platformColumns],
      ['.compatibility-section', viewport.compatibilityColumns],
    ] as const) {
      const columns = await page
        .locator(selector)
        .evaluate((element) =>
          getComputedStyle(element)
            .gridTemplateColumns.split(' ')
            .filter(Boolean),
        );
      expect(columns).toHaveLength(expectedColumns);
    }

    if (viewport.width === 829) {
      for (const card of await page.locator('.capability-grid > li').all()) {
        expect((await card.boundingBox())?.height ?? 0).toBeLessThan(190);
      }
    }

    const screenshotSlot = page.getByTestId('app-screenshot-slot');
    await expect(screenshotSlot).toBeVisible();
    const screenshotBox = await screenshotSlot.boundingBox();
    expect(
      (screenshotBox?.width ?? 0) / (screenshotBox?.height ?? 1),
    ).toBeCloseTo(1600 / 1077, 2);
    await expect(page.getByTestId('platform-macos')).toBeVisible();
  }
});

test('Japanese capability headings stay inside their cards', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1098, height: 862 });
  await page.goto('/ja/');
  await page.evaluate(() => document.fonts.ready);

  for (const heading of await page.locator('.capability-grid h3').all()) {
    const headingBox = await heading.boundingBox();
    const cardBox = await heading.locator('xpath=ancestor::li').boundingBox();

    expect(headingBox).not.toBeNull();
    expect(cardBox).not.toBeNull();
    expect(headingBox!.x + headingBox!.width).toBeLessThanOrEqual(
      cardBox!.x + cardBox!.width,
    );
  }
});

test('reduced motion preserves every homepage section', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');

  for (const element of await page.locator('[data-reveal]').all()) {
    await expect(element).toHaveCSS('opacity', '1');
    await expect(element).toHaveCSS('transform', 'none');
  }
});
