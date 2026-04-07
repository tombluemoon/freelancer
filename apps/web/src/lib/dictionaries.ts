import type { Locale } from '@freelancer/shared';

export const dictionaries = {
  en: {
    brand: 'Freelancer',
    tagline: 'Find the right gig. Find the right worker.',
    homeLead:
      'A bilingual marketplace for people who need flexible work and teams that need flexible talent.',
    browse: 'Browse listings',
    post: 'Post a job',
    demo: 'Use demo sign-in',
    publicListings: 'Public listings',
    inbox: 'Inbox',
    admin: 'Admin',
  },
  ja: {
    brand: 'Freelancer',
    tagline: '必要な仕事を見つける。必要な人を見つける。',
    homeLead:
      '柔軟な仕事を探す人と、柔軟な働き手を探すチームをつなぐ、英語と日本語対応のマーケットプレイスです。',
    browse: '求人を見る',
    post: '仕事を掲載する',
    demo: 'デモでサインイン',
    publicListings: '公開求人',
    inbox: '受信箱',
    admin: '管理',
  },
} as const;

export function getDictionary(locale: Locale) {
  return dictionaries[locale] ?? dictionaries.en;
}
