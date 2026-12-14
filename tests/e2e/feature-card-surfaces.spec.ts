import { expect, test } from '@playwright/test';

for (const width of [390, 852, 1440]) {
  for (const path of ['/', '/ja/']) {
    test(`organization and reading previews keep their original proportions at ${width}px on ${path}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 852 });
      await page.goto(path);

      for (const selector of [
        '.shelf-preview img:visible',
        '.app-preview-image:visible',
      ]) {
        const preview = page.locator(selector);
        await preview.scrollIntoViewIfNeeded();
        const metrics = await preview.evaluate(
          async (img: HTMLImageElement) => {
            await img.decode();
            const box = img.getBoundingClientRect();
            return {
              rendered: box.width / box.height,
              source: img.naturalWidth / img.naturalHeight,
              width: box.width,
            };
          },
        );
        expect(metrics.rendered).toBeCloseTo(metrics.source, 2);
        expect(metrics.width).toBeGreaterThan(width / 3);
      }
    });
  }
}

for (const path of ['/', '/ja/']) {
  test(`${path} shows a single series window without an extra frame at every breakpoint`, async ({
    page,
  }) => {
    await page.goto(path);
    const preview = page.locator('.shelf-preview');
    const series = preview.getByRole('img', {
      name:
        path === '/'
          ? 'A comic series and its volumes in Owlaria for Mac'
          : 'Mac版Owlariaでシリーズの各巻を並べた画面',
    });
    for (const width of [1173, 960, 852, 515, 320]) {
      await page.setViewportSize({ width, height: 853 });
      await expect(preview.locator('img:visible')).toHaveCount(1);
      await expect(series).toBeVisible();
      await expect(series).toHaveAttribute(
        'src',
        '/screenshots/owlaria-series-macos.webp',
      );
      await expect(preview).toHaveCSS('box-shadow', 'none');
      await expect(preview).toHaveCSS('border-style', 'none');
      if (width === 852)
        expect((await series.boundingBox())!.width).toBeGreaterThan(600);
    }
  });
}
