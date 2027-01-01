import type { Locale } from '../i18n/config';

export type PlatformId = 'macos' | 'ios';
export type HomeCapabilityIconName =
  'search' | 'tracking' | 'privacy' | 'statistics';

export type Platform = {
  id: PlatformId;
  storeUrl?: string;
};

export type PlatformAction =
  | {
      kind: 'link';
      label: string;
      href: string;
    }
  | {
      kind: 'pending';
      label: string;
    };

export type HomeCopy = {
  metadata: {
    title: string;
    description: string;
  };
  hero: {
    description: string;
    heading: string;
    kicker: string;
    lines: [string, string];
    actions: {
      get: string;
      start: string;
      tour: string;
      features: string;
      purchases: string;
    };
    preview: {
      label: string;
      desktopLabel: string;
      mobileLabel: string;
      duoLabel: string;
    };
  };
  capabilities: {
    eyebrow: string;
    heading: string;
    desktopLines: string[];
    mobileLines: string[];
    body: string[];
    action: string;
    items: Array<{
      icon: HomeCapabilityIconName;
      title: string;
      titlePhrases?: string[];
      body: string;
    }>;
  };
  features: {
    eyebrow: string;
    heading: string;
    body: string;
    seriesAlt: string;
  };
  screenshotShowcase: {
    eyebrow: string;
    heading: string;
    body: string;
    cleanAlt: string;
    controlsAlt: string;
    reading: string;
    controls: string;
  };
  duo: {
    eyebrow: string;
    heading: string;
    body: string;
    unfolded: string;
    folded: string;
    caption: string;
  };
  compatibility: {
    eyebrow: string;
    heading: string;
    body: string[];
    formats: string[];
    passwordLabel: string;
    passwordFormats: string;
  };
  platforms: {
    heading: string;
    pendingHeading: string;
    included: string;
    heroFreeNote: string;
    freeNote: string;
    deviceLabel: string;
    purchaseNote: string[];
    comingSoon: string;
    futureLabel: string;
    futurePlatforms: string[];
    labels: Record<
      PlatformId,
      { name: string; device: string; detail: string; download: string }
    >;
  };
};

const productionStoreUrls: Record<
  Locale,
  Partial<Record<PlatformId, string>>
> = {
  en: {
    macos: 'https://apps.apple.com/us/app/owlaria/id6789928563?platform=mac',
    ios: 'https://apps.apple.com/us/app/owlaria/id6789928563',
  },
  ja: {
    macos: 'https://apps.apple.com/jp/app/owlaria/id6789928563?platform=mac',
    ios: 'https://apps.apple.com/jp/app/owlaria/id6789928563',
  },
};
const fixtureStoreUrls: Record<PlatformId, string> = {
  macos: 'https://store.example.invalid/macos',
  ios: 'https://store.example.invalid/ios',
};

const storeFixture = process.env.OWLARIA_STORE_FIXTURE;
export function platformsFor(locale: Locale): Platform[] {
  const storeUrls: Partial<Record<PlatformId, string>> =
    storeFixture === 'available'
      ? fixtureStoreUrls
      : storeFixture === 'pending'
        ? {}
        : productionStoreUrls[locale];

  return [
    { id: 'macos', storeUrl: storeUrls.macos },
    { id: 'ios', storeUrl: storeUrls.ios },
  ];
}

export const platformAction = (
  platform: Platform,
  storeLabel: string,
  pendingLabel: string,
): PlatformAction =>
  platform.storeUrl
    ? { kind: 'link', label: storeLabel, href: platform.storeUrl }
    : { kind: 'pending', label: pendingLabel };

export const homeCopy: Record<Locale, HomeCopy> = {
  en: {
    metadata: {
      title: 'Owlaria — Comic Viewer & Library with NAS Support',
      description:
        'Read and organize comics from NAS and local folders without modifying your source files. A comic viewer and library with two-page spreads, saved reading positions, and series management.',
    },
    hero: {
      kicker: 'Comic reader for Mac and iPhone',
      heading: 'Your folders. Your bookshelf.',
      lines: ['Your folders.', 'Your bookshelf.'],
      description:
        'Organize and read comics from your NAS or local folders without changing the original files.',
      actions: {
        get: 'Get Owlaria',
        start: 'Start for free',
        tour: 'Take a tour',
        features: 'Explore features',
        purchases: 'Compare plans',
      },
      preview: {
        label: 'Owlaria product preview',
        desktopLabel: 'Mac library screenshot',
        mobileLabel: 'iPhone library screenshot',
        duoLabel:
          'Library on the iPhone Duo cover display in portrait orientation',
      },
    },
    features: {
      eyebrow: 'Organize',
      heading: 'One shelf for every series.',
      body: 'Bring folders from different drives and SMB shares into one library. Series, tags, ratings, and covers stay inside Owlaria, so your folders stay as you left them.',
      seriesAlt: 'A comic series and its volumes in Owlaria for Mac',
    },
    screenshotShowcase: {
      eyebrow: 'See Owlaria in action',
      heading: 'When you read, nothing gets in the way.',
      body: 'Switch between single pages and spreads to suit each comic.',
      reading: 'Reading view',
      controls: 'Reader controls',
      controlsAlt: 'A comic spread with viewer controls in Owlaria for Mac',
      cleanAlt: 'A comic spread in the Owlaria viewer on macOS',
    },
    duo: {
      eyebrow: 'Automatic page layouts',
      heading: 'Read on iPhone Duo.',
      body: 'Owlaria can switch between a two-page spread and a single page as you unfold and fold your phone.',
      unfolded: 'Unfold for a two-page spread',
      folded: 'Fold for a single page',
      caption: 'Illustration of the two layouts',
    },
    compatibility: {
      eyebrow: 'Compatibility',
      heading: 'Open the files you already have.',
      body: [
        'Add archives to your library and start reading without converting files or extracting them into folders first.',
      ],
      formats: ['ZIP', 'CBZ', 'RAR', 'CBR', '7Z', 'CB7', 'LZH', 'PDF'],
      passwordLabel: 'Password-protected archives',
      passwordFormats: 'ZIP · CBZ · RAR · CBR · 7Z · CB7',
    },
    capabilities: {
      eyebrow: 'Built for collections that keep growing',
      heading: 'More than a folder browser.',
      desktopLines: ['More than', 'a folder browser.'],
      mobileLines: ['More than', 'a folder', 'browser.'],
      body: [
        'Find what you want, even among thousands of books.',
        'Keep series together, protect private libraries, and see how your reading changes over time.',
      ],
      action: 'Explore every feature',
      items: [
        {
          icon: 'search',
          title: 'Powerful library search',
          body: 'Search and filter by title, author, series, tags, rating, reading state, and more.',
        },
        {
          icon: 'tracking',
          title: 'Smart file tracking',
          titlePhrases: ['Smart file', 'tracking'],
          body: 'Keep your app metadata when a source file is moved or renamed.',
        },
        {
          icon: 'privacy',
          title: 'Private libraries',
          titlePhrases: ['Private', 'libraries'],
          body: 'Lock selected libraries and unlock them with Touch ID or Face ID.',
        },
        {
          icon: 'statistics',
          title: 'Reading insights',
          body: 'Review reading time, finished books, pages, and activity trends.',
        },
      ],
    },
    platforms: {
      heading: 'Get Owlaria',
      pendingHeading: 'Supported devices',
      included: 'Every feature is included.',
      heroFreeNote: 'Free: 1 library · 100 books',
      freeNote: 'Free for 1 library and up to 100 books',
      deviceLabel: 'Choose a device',
      purchaseNote: [
        'Owlaria Plus is a one-time purchase per operating system.',
        'It removes the library and book limits.',
        'Check the App Store price shown in the app.',
      ],
      comingSoon: 'Coming soon',
      futureLabel: 'Also planned',
      futurePlatforms: ['Windows', 'Android'],
      labels: {
        macos: {
          name: 'Owlaria for Mac',
          device: 'Mac',
          detail: 'Mac App Store',
          download: 'Download Owlaria for Mac on the Mac App Store',
        },
        ios: {
          name: 'Owlaria for iPhone',
          device: 'iPhone',
          detail: 'App Store',
          download: 'Download Owlaria for iPhone on the App Store',
        },
      },
    },
  },
  ja: {
    metadata: {
      title: 'Owlaria — NAS対応コミックビューア＆ライブラリ',
      description:
        'NASやローカルフォルダのコミックを、元のファイルを変更せずに整理して読めるコミックビューア＆ライブラリ。見開き表示、読書位置の保存、シリーズ管理に対応しています。',
    },
    hero: {
      kicker: 'Mac・iPhone向けコミックビューア',
      heading: 'フォルダのまま、自分の本棚へ。',
      lines: ['フォルダのまま、', '自分の本棚へ。'],
      description:
        'NASやローカルのコミックを、元のファイルを変えずに整理して読めます。',
      actions: {
        get: '入手する',
        start: '無料で始める',
        tour: '使い方を見る',
        features: '機能を見る',
        purchases: 'プランを比較する',
      },
      preview: {
        label: 'Owlariaのアプリ画面',
        desktopLabel: 'Mac版ライブラリ画面',
        mobileLabel: 'iPhone版ライブラリ画面',
        duoLabel: 'iPhone Duoの外画面に縦向きで表示したライブラリ',
      },
    },
    features: {
      eyebrow: '整理する',
      heading: '別々の場所にある巻も、ひとつのシリーズに。',
      body: '複数のドライブやSMB共有のフォルダをひとつのライブラリに。タグ、評価、表紙、シリーズはOwlariaの中で管理し、元のフォルダ構成を保ちます。',
      seriesAlt: 'Mac版Owlariaでシリーズの各巻を並べた画面',
    },
    screenshotShowcase: {
      eyebrow: '実際のアプリ画面',
      heading: '読むときは、作品だけに集中。',
      body: '単ページも見開きも、作品に合わせて心地よく表示できます。',
      reading: '読書画面',
      controls: '操作画面',
      controlsAlt: 'Mac版Owlariaの見開きに操作パネルを表示した画面',
      cleanAlt: 'macOS版Owlariaビューアで表示したコミックの見開き',
    },
    duo: {
      eyebrow: '表示の自動切り替え',
      heading: 'iPhone Duoに対応。',
      body: '端末の開閉に合わせて、見開きと単ページを自動で切り替えられます。',
      unfolded: '開くと見開き',
      folded: '閉じると単ページ',
      caption: '表示イメージ',
    },
    compatibility: {
      eyebrow: '対応形式',
      heading: 'いつものファイルを、そのまま開ける。',
      body: [
        'ファイルを変換したり、アーカイブを展開したりせず、ライブラリに登録してそのまま閲覧できます。',
      ],
      formats: ['ZIP', 'CBZ', 'RAR', 'CBR', '7Z', 'CB7', 'LZH', 'PDF'],
      passwordLabel: 'パスワード付きアーカイブにも対応',
      passwordFormats: 'ZIP · CBZ · RAR · CBR · 7Z · CB7',
    },
    capabilities: {
      eyebrow: '増え続ける蔵書のために',
      heading: 'フォルダを超えて、見つかる本棚へ。',
      desktopLines: ['フォルダを超えて、', '見つかる本棚へ。'],
      mobileLines: ['フォルダを超えて、', '見つかる本棚へ。'],
      body: [
        '何千冊の中からでも、読みたい一冊をすぐに見つけられます。',
        'シリーズをまとめ、プライベートな本棚を守り、読書の変化を振り返れます。',
      ],
      action: 'すべての機能を見る',
      items: [
        {
          icon: 'search',
          title: '細かな検索と絞り込み',
          body: 'タイトル、著者、シリーズ、タグ、評価、読書状態などから探せます。',
        },
        {
          icon: 'tracking',
          title: 'ファイル移動を追跡',
          titlePhrases: ['ファイル', '移動を追跡'],
          body: '保存場所や名前が変わっても、Owlaria内のメタデータを維持します。',
        },
        {
          icon: 'privacy',
          title: 'プライベートライブラリ',
          titlePhrases: ['プライベート', 'ライブラリ'],
          body: '選んだライブラリをロックし、Touch IDやFace IDで解除できます。',
        },
        {
          icon: 'statistics',
          title: '読書を振り返る統計',
          body: '読書時間、読了冊数、ページ数、アクティビティの傾向を確認できます。',
        },
      ],
    },
    platforms: {
      heading: 'Owlariaを入手',
      pendingHeading: '対応端末',
      included: 'すべての機能を使えます。',
      heroFreeNote: '無料：1ライブラリ・100冊まで',
      freeNote: '1ライブラリ・100冊まで無料',
      deviceLabel: 'ダウンロードする端末',
      purchaseNote: [
        'Owlaria PlusはOSごとの買い切りです。',
        'ライブラリ数と冊数の上限を解除できます。',
        '価格はアプリ内のApp Store表示をご確認ください。',
      ],
      comingSoon: '近日公開',
      futureLabel: '今後登場予定',
      futurePlatforms: ['Windows', 'Android'],
      labels: {
        macos: {
          name: 'Owlaria for Mac',
          device: 'Mac',
          detail: 'Mac App Store',
          download: 'Mac版OwlariaをMac App Storeからダウンロード',
        },
        ios: {
          name: 'Owlaria for iPhone',
          device: 'iPhone',
          detail: 'App Store',
          download: 'iPhone版OwlariaをApp Storeからダウンロード',
        },
      },
    },
  },
};
