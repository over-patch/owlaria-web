import type { Locale } from '../i18n/config';

type PlansCopy = {
  metadata: { title: string; description: string };
  title: string;
  heading: [string, string];
  intro: string;
  compareAction: string;
  actions: {
    start: string;
    availability: string;
    conditions: string;
    features: string;
  };
  table: {
    caption: string;
    item: string;
    plans: { free: string; plus: string };
    note: [string, string];
    rows: { label: string; free: string; plus: string }[];
  };
  conditionsTitle: string;
  conditions: { title: string; body: string }[];
  availabilityTitle: string;
  pendingAvailabilityTitle: string;
  supportTitle: string;
  supportBody: string;
  supportAction: string;
  teaser: { title: string; free: string; plus: string };
};

export const plansCopy: Record<Locale, PlansCopy> = {
  en: {
    metadata: {
      title: 'Plans & Pricing · Owlaria',
      description:
        'Compare Owlaria Free and Plus. Every feature is free with one library and up to 100 books. Plus removes both limits with a one-time purchase per OS.',
    },
    title: 'Plans & Pricing',
    heading: ['Read for free.', 'Grow with Plus.'],
    intro: 'Every feature is included in both Free and Plus.',
    compareAction: 'Compare plans',
    actions: {
      start: 'Start for free',
      availability: 'Check availability',
      conditions: 'Plus purchase details',
      features: 'View feature details',
    },
    table: {
      caption: 'Compare Owlaria Free and Plus',
      item: 'What’s included',
      plans: { free: 'Free', plus: 'Owlaria Plus' },
      note: [
        'Plus is a one-time in-app purchase per operating system.',
        'Check the App Store price on the purchase screen in Owlaria.',
      ],
      rows: [
        { label: 'Libraries', free: '1', plus: 'No limit' },
        { label: 'Books', free: 'Up to 100', plus: 'No limit' },
      ],
    },
    conditionsTitle: 'Plus purchase details',
    conditions: [
      {
        title: 'Separate purchases for each OS',
        body: 'Plus for iOS and Plus for macOS are separate products. To use Plus on both, purchase it separately on each OS. Purchases cannot be transferred or restored across operating systems.',
      },
      {
        title: 'Prices by country or region',
        body: 'Prices may vary by country or region.',
      },
    ],
    availabilityTitle: 'Get Owlaria',
    pendingAvailabilityTitle: 'Owlaria availability',
    supportTitle: 'Already purchased Plus?',
    supportBody:
      'Find guidance on restoring a purchase, requesting a refund, or a purchase not appearing in the app.',
    supportAction: 'Purchases, restores, and refunds',
    teaser: {
      title: 'Start free. Grow with Plus.',
      free: 'Every feature. One library. Up to 100 books.',
      plus: 'Plus removes the library and book limits with a one-time purchase per OS.',
    },
  },
  ja: {
    metadata: {
      title: 'プランと料金 · Owlaria',
      description:
        'Owlariaの無料版とPlusを比較。すべての機能を1ライブラリ・100冊まで無料で利用できます。PlusはOSごとの買い切りでライブラリ数と冊数の上限を解除します。',
    },
    title: 'プランと料金',
    heading: ['無料で読む。', '本が増えたらPlusへ。'],
    intro: '無料版もPlusも、すべての機能を使えます。',
    compareAction: 'プランを比較する',
    actions: {
      start: '無料で始める',
      availability: '配信状況を確認',
      conditions: 'Plusの購入条件',
      features: '使える機能の詳細を見る',
    },
    table: {
      caption: 'Owlariaの無料版とPlusの比較',
      item: '比較項目',
      plans: { free: '無料版', plus: 'Owlaria Plus' },
      note: [
        'PlusはOSごとの買い切りのアプリ内課金です。',
        '価格はアプリ内の購入画面でご確認ください。',
      ],
      rows: [
        { label: 'ライブラリ数', free: '1つまで', plus: '上限なし' },
        { label: '登録冊数', free: '100冊まで', plus: '上限なし' },
      ],
    },
    conditionsTitle: 'Plusの購入条件',
    conditions: [
      {
        title: 'iOS版とmacOS版は別購入',
        body: 'iOS版とmacOS版のPlusは別商品です。両方でPlusを利用する場合は、それぞれのOSで購入が必要です。異なるOSへの購入の引き継ぎや復元はできません。',
      },
      {
        title: '国・地域ごとの価格',
        body: '価格は国や地域によって異なる場合があります。',
      },
    ],
    availabilityTitle: 'Owlariaを入手',
    pendingAvailabilityTitle: 'Owlariaの配信状況',
    supportTitle: 'Plusを購入済みの方へ',
    supportBody:
      '購入の復元、返金の申請、購入がアプリに反映されない場合の案内はこちら。',
    supportAction: '購入・復元・返金について',
    teaser: {
      title: 'まずは無料で。本が増えたらPlusへ。',
      free: '全機能・1ライブラリ・100冊まで無料。',
      plus: 'PlusはOSごとの買い切りで、ライブラリ数と冊数の上限を解除します。',
    },
  },
};
