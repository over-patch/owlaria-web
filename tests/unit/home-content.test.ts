import { describe, expect, it } from 'vitest';

import { homeCopy, platformAction, platformsFor } from '../../src/content/home';

describe('homepage content', () => {
  it('leads with turning existing folders into a comic library', () => {
    expect(homeCopy.en.hero.heading).toBe('Your folders. Your bookshelf.');
    expect(homeCopy.ja.hero.heading).toBe('フォルダのまま、自分の本棚へ。');
    expect(homeCopy.en.hero.description).toContain(
      'without changing the original files',
    );
    expect(homeCopy.ja.hero.description).toContain('元のファイルを変えずに');
    for (const locale of ['en', 'ja'] as const) {
      const hero = homeCopy[locale].hero;
      expect(hero.lines.join(locale === 'ja' ? '' : ' ')).toBe(hero.heading);
      expect(hero.description).toContain('NAS');
    }
  });

  it('keeps the homepage focused by omitting a duplicate product story', () => {
    expect('productStory' in homeCopy.en).toBe(false);
    expect('productStory' in homeCopy.ja).toBe(false);
  });

  it('uses descriptive localized search titles', () => {
    expect(homeCopy.en.metadata.title).toBe(
      'Owlaria — Comic Viewer & Library with NAS Support',
    );
    expect(homeCopy.ja.metadata.title).toBe(
      'Owlaria — NAS対応コミックビューア＆ライブラリ',
    );
  });

  it('offers useful next steps in the hero', () => {
    expect(homeCopy.en.hero.actions.start).toBe('Start for free');
    expect(homeCopy.ja.hero.actions.start).toBe('無料で始める');
    expect(homeCopy.en.hero.actions.tour).toBe('Take a tour');
    expect(homeCopy.ja.hero.actions.tour).toBe('使い方を見る');
  });

  it('keeps organization separate from source files', () => {
    expect(homeCopy.en.features.body).toContain('inside Owlaria');
    expect(homeCopy.ja.features.body).toContain('Owlariaの中');
  });

  it('describes the localized macOS screenshot showcase', () => {
    expect(homeCopy.en.screenshotShowcase).toMatchObject({
      eyebrow: 'See Owlaria in action',
      heading: 'When you read, nothing gets in the way.',
      body: 'Switch between single pages and spreads to suit each comic.',
      cleanAlt: 'A comic spread in the Owlaria viewer on macOS',
    });
    expect(homeCopy.ja.screenshotShowcase).toMatchObject({
      eyebrow: '実際のアプリ画面',
      heading: '読むときは、作品だけに集中。',
      body: '単ページも見開きも、作品に合わせて心地よく表示できます。',
      cleanAlt: 'macOS版Owlariaビューアで表示したコミックの見開き',
    });
  });

  it('describes localized product screenshots in the hero', () => {
    expect(homeCopy.en.hero.preview).toEqual({
      label: 'Owlaria product preview',
      desktopLabel: 'Mac library screenshot',
      mobileLabel: 'iPhone library screenshot',
      duoLabel:
        'Library on the iPhone Duo cover display in portrait orientation',
    });
    expect(homeCopy.ja.hero.preview).toEqual({
      label: 'Owlariaのアプリ画面',
      desktopLabel: 'Mac版ライブラリ画面',
      mobileLabel: 'iPhone版ライブラリ画面',
      duoLabel: 'iPhone Duoの外画面に縦向きで表示したライブラリ',
    });
  });

  it('states the supported formats and password-protected archive formats', () => {
    expect(homeCopy.en.compatibility).toEqual({
      eyebrow: 'Compatibility',
      heading: 'Open the files you already have.',
      body: [
        'Add archives to your library and start reading without converting files or extracting them into folders first.',
      ],
      formats: ['ZIP', 'CBZ', 'RAR', 'CBR', '7Z', 'CB7', 'LZH', 'PDF'],
      passwordLabel: 'Password-protected archives',
      passwordFormats: 'ZIP · CBZ · RAR · CBR · 7Z · CB7',
    });
    expect(homeCopy.ja.compatibility).toEqual({
      eyebrow: '対応形式',
      heading: 'いつものファイルを、そのまま開ける。',
      body: [
        'ファイルを変換したり、アーカイブを展開したりせず、ライブラリに登録してそのまま閲覧できます。',
      ],
      formats: ['ZIP', 'CBZ', 'RAR', 'CBR', '7Z', 'CB7', 'LZH', 'PDF'],
      passwordLabel: 'パスワード付きアーカイブにも対応',
      passwordFormats: 'ZIP · CBZ · RAR · CBR · 7Z · CB7',
    });
  });

  it('uses the established design claim instead of an absolute guarantee', () => {
    expect(JSON.stringify(homeCopy)).not.toMatch(
      /never rewrites|never modifies|一切変更|絶対に変更/i,
    );
  });

  it('links the broader capability teaser to the localized feature catalog', () => {
    expect(homeCopy.en.capabilities.action).toBe('Explore every feature');
    expect(homeCopy.ja.capabilities.action).toBe('すべての機能を見る');
    expect(homeCopy.en.capabilities.body).toEqual([
      'Find what you want, even among thousands of books.',
      'Keep series together, protect private libraries, and see how your reading changes over time.',
    ]);
    expect(homeCopy.ja.capabilities.body).toEqual([
      '何千冊の中からでも、読みたい一冊をすぐに見つけられます。',
      'シリーズをまとめ、プライベートな本棚を守り、読書の変化を振り返れます。',
    ]);
    expect(homeCopy.en.capabilities.items).toHaveLength(4);
    expect(homeCopy.ja.capabilities.items).toHaveLength(4);
  });

  it('keeps unavailable Store destinations as non-link data', () => {
    const platforms = platformsFor('en');
    expect(platforms.map((platform) => platform.id)).toEqual(['macos', 'ios']);
    expect(
      platforms.map((platform) =>
        platformAction({ id: platform.id }, 'Store', 'Coming soon'),
      ),
    ).toEqual([
      { kind: 'pending', label: 'Coming soon' },
      { kind: 'pending', label: 'Coming soon' },
    ]);
  });

  it('creates a Store link action only when a confirmed URL exists', () => {
    expect(
      platformAction(
        {
          id: 'macos',
          storeUrl: 'https://apps.apple.com/app/owlaria/id123456789',
        },
        'Mac App Store',
        'Coming soon',
      ),
    ).toEqual({
      kind: 'link',
      label: 'Mac App Store',
      href: 'https://apps.apple.com/app/owlaria/id123456789',
    });
  });

  it('leads with free access while keeping paid upgrades platform-specific', () => {
    expect(homeCopy.en.platforms.freeNote).toBe(
      'Free for 1 library and up to 100 books',
    );
    expect(homeCopy.en.platforms.included).toBe('Every feature is included.');
    expect(homeCopy.en.platforms.purchaseNote).toEqual([
      'Owlaria Plus is a one-time purchase per operating system.',
      'It removes the library and book limits.',
      'Check the App Store price shown in the app.',
    ]);
    expect(homeCopy.ja.platforms.freeNote).toBe('1ライブラリ・100冊まで無料');
    expect(homeCopy.ja.platforms.included).toBe('すべての機能を使えます。');
    expect(homeCopy.ja.platforms.purchaseNote).toEqual([
      'Owlaria PlusはOSごとの買い切りです。',
      'ライブラリ数と冊数の上限を解除できます。',
      '価格はアプリ内のApp Store表示をご確認ください。',
    ]);
    expect(homeCopy.en.platforms.heroFreeNote).toBe(
      'Free: 1 library · 100 books',
    );
    expect(homeCopy.ja.platforms.heroFreeNote).toBe(
      '無料：1ライブラリ・100冊まで',
    );
  });

  it('assigns a meaningful icon to every capability card', () => {
    for (const locale of ['en', 'ja'] as const) {
      expect(
        homeCopy[locale].capabilities.items.map((item) => item.icon),
      ).toEqual(['search', 'tracking', 'privacy', 'statistics']);
    }
  });

  it('announces Windows and Android without presenting them as available', () => {
    expect(homeCopy.en.platforms.futurePlatforms).toEqual([
      'Windows',
      'Android',
    ]);
    expect(homeCopy.ja.platforms.futurePlatforms).toEqual([
      'Windows',
      'Android',
    ]);
    expect(homeCopy.en.platforms.futureLabel).toBe('Also planned');
    expect(homeCopy.ja.platforms.futureLabel).toBe('今後登場予定');
  });

  it('ends the homepage with the platform section instead of a duplicate closing panel', () => {
    expect('closing' in homeCopy.en).toBe(false);
    expect('closing' in homeCopy.ja).toBe(false);
  });
});
