import { expect, test } from '@playwright/test';

const legalPages = [
  {
    locale: 'en',
    privacyPath: '/privacy/',
    termsPath: '/terms/',
    privacyHeading: 'Owlaria Privacy Policy',
    termsHeading: 'Owlaria Terms of Use',
    effectiveDate: 'August 15, 2026',
    privacyUpdatedDate: 'January 2, 2027',
    privacyContact: 'overpatch.ch@gmail.com',
    diagnosticDefault:
      'In the Owlaria app, diagnostic inclusion is on by default when the form opens. You can review the information and turn it off before submitting.',
    purchasesPath: '/support/purchases/',
    alternatePrivacyPath: '/ja/privacy/',
    alternateTermsPath: '/ja/terms/',
  },
  {
    locale: 'ja',
    privacyPath: '/ja/privacy/',
    termsPath: '/ja/terms/',
    privacyHeading: 'Owlaria プライバシーポリシー',
    termsHeading: 'Owlaria 利用規約',
    effectiveDate: '2026年8月15日',
    privacyUpdatedDate: '2027年1月2日',
    privacyContact: 'overpatch.ch@gmail.com',
    diagnosticDefault:
      'Owlariaアプリでは、フォームを開いた時点で診断情報の添付がONになっています。送信前に内容を確認し、OFFへ変更できます。',
    purchasesPath: '/ja/support/purchases/',
    alternatePrivacyPath: '/privacy/',
    alternateTermsPath: '/terms/',
  },
] as const;

for (const legalPage of legalPages) {
  test(`${legalPage.termsPath} opens the compact mobile contents and focuses an article`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto(legalPage.termsPath);

    const contents = page.locator('details.legal-contents');
    const firstLink = contents.getByRole('link').first();
    await expect(contents).toBeVisible();
    await expect(firstLink).toBeHidden();
    await contents.locator('summary').press('Enter');
    await expect(firstLink).toBeVisible();
    const target = (await firstLink.getAttribute('href'))!;
    await firstLink.press('Enter');
    await expect(page.locator(target)).toBeFocused();
  });

  test(`${legalPage.privacyPath} publishes the complete privacy policy`, async ({
    page,
  }) => {
    const response = await page.goto(legalPage.privacyPath);

    expect(response?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute(
      'lang',
      legalPage.locale,
    );
    await expect(
      page.getByRole('heading', {
        level: 1,
        name: legalPage.privacyHeading,
      }),
    ).toBeVisible();
    await expect(page.getByText(legalPage.effectiveDate)).toHaveCount(1);
    await expect(page.getByText(legalPage.privacyUpdatedDate)).toHaveCount(1);
    const analytics = page.locator('#analytics');
    await expect(analytics.getByRole('heading', { level: 3 })).toHaveText(
      legalPage.locale === 'en'
        ? [
            '5.1 Owlaria app',
            '5.2 Website analytics by region',
            '5.3 What the website measures',
            '5.4 Website language preference',
          ]
        : [
            '5.1 Owlariaアプリ',
            '5.2 公式Webサイトの解析開始条件',
            '5.3 公式Webサイトで計測する内容',
            '5.4 公式Webサイトの言語設定',
          ],
    );
    await expect(
      page.locator('#providers a[href="https://country.is/"]'),
    ).toBeVisible();
    await expect(page.getByText(legalPage.privacyContact)).toBeVisible();
    await expect(
      page.getByText(legalPage.diagnosticDefault, { exact: true }),
    ).toBeVisible();
    await expect(page.locator('[data-legal-section]')).toHaveCount(12);
    await expect(page.getByText(/being prepared|準備しています/)).toHaveCount(
      0,
    );
    await expect(page.getByTestId('header-locale-switch')).toHaveAttribute(
      'href',
      legalPage.alternatePrivacyPath,
    );
  });

  for (const width of [390, 1440]) {
    test(`${legalPage.privacyPath} fits the analytics section at ${width}px`, async ({
      page,
    }, info) => {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 1000 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(legalPage.privacyPath + '#analytics');
      const section = page.locator('#analytics');
      await expect(section).toBeInViewport();
      await page.evaluate(() => document.fonts.ready);
      expect(
        await section.evaluate((el) => el.scrollWidth <= el.clientWidth),
      ).toBe(true);
      await info.attach('policy-' + legalPage.locale + width + '.png', {
        body: await section.screenshot(),
        contentType: 'image/png',
      });
    });
  }

  test(`${legalPage.termsPath} publishes the complete terms`, async ({
    page,
  }) => {
    const response = await page.goto(legalPage.termsPath);

    expect(response?.status()).toBe(200);
    await expect(page.locator('html')).toHaveAttribute(
      'lang',
      legalPage.locale,
    );
    await expect(
      page.getByRole('heading', {
        level: 1,
        name: legalPage.termsHeading,
      }),
    ).toBeVisible();
    await expect(page.getByText(legalPage.effectiveDate)).toHaveCount(2);
    await expect(page.locator('[data-legal-section]')).toHaveCount(16);
    await expect(
      page.locator('main').locator(`a[href="${legalPage.purchasesPath}"]`),
    ).toHaveCount(1);
    await expect(page.getByText(/being prepared|準備しています/)).toHaveCount(
      0,
    );
    await expect(page.getByTestId('header-locale-switch')).toHaveAttribute(
      'href',
      legalPage.alternateTermsPath,
    );
  });
}

test('legal pages remain readable on mobile without horizontal overflow', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });

  for (const path of ['/privacy/', '/ja/privacy/', '/terms/', '/ja/terms/']) {
    await page.goto(path);
    const hasHorizontalOverflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth,
    );

    expect(hasHorizontalOverflow).toBe(false);
    const columns = await page
      .locator('.legal-layout')
      .evaluate((element) => getComputedStyle(element).gridTemplateColumns);
    expect(columns.split(' ')).toHaveLength(1);
  }
});
