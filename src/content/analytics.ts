import type { Locale } from '../i18n/config';

interface AnalyticsChoice {
  settings: string;
  title: string;
  description: string;
  automaticTitle: string;
  automaticDescription: string;
  keep: string;
  accept: string;
  decline: string;
}

export const analyticsCopy: Record<Locale, AnalyticsChoice> = {
  en: {
    settings: 'Analytics settings',
    title: 'Allow website analytics?',
    description:
      'With your permission, we use Google Analytics cookies to measure page views and clicks on download buttons and App Store links. You can use the entire site either way and change your choice in the footer.',
    automaticTitle: 'Website analytics are on',
    automaticDescription:
      'For visits from Japan, we use Google Analytics cookies by default to measure page views and clicks on download buttons and App Store links. You can decline without losing any features.',
    keep: 'Keep on',
    accept: 'Allow',
    decline: 'Decline',
  },
  ja: {
    settings: 'アクセス解析の設定',
    title: 'アクセス解析を許可しますか？',
    description:
      '同意いただいた場合、Google アナリティクスの Cookie を使い、ページの閲覧とダウンロードボタンや App Store リンクのクリックを計測します。拒否してもすべての機能を利用でき、設定はフッターからいつでも変更できます。',
    automaticTitle: 'アクセス解析はオンです',
    automaticDescription:
      '日本からのアクセスでは、初期設定で Google アナリティクスの Cookie を使い、ページの閲覧とダウンロードボタンや App Store リンクのクリックを計測します。拒否してもすべての機能を利用できます。',
    keep: 'オンのまま',
    accept: '許可する',
    decline: '拒否する',
  },
};
