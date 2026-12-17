import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import shared from '@/src/features/home/components/Landing/landing.module.css';
import { LandingMotion } from '@/src/features/home/components/Landing/LandingMotion';
import { PageHero } from '@/src/features/home/components/Landing/PageHero';
import { richTags } from '@/src/features/home/components/Landing/landingUtils';
import { NewsContent } from '@/src/features/news/components/NewsContent/NewsContent';
import { mapCmsArticleToNewsArticle } from '@/src/features/news/mappers/article.mapper';
import {
  getPublishedArticles,
  getArticleCounts,
} from '@/backend/article/application/server-facade';
import type { NewsCategory, NewsTab } from '@/src/features/news/types/article.types';
import { buildPageMetadata, isAppLocale, type AppLocale } from '@/lib/seo';

interface Props {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ category?: string; search?: string }>;
}

const VALID_CATEGORIES: NewsCategory[] = [
  'company',
  'construction',
  'technology',
];

/** Upper bound for one fetch; the list is filtered and paged on the client. */
const MAX_ARTICLES = 1000;

const NEWS_META: Record<AppLocale, { title: string; description: string }> = {
  ko: {
    title: '뉴스 | digitalPresso',
    description:
      '건설·안전·AI 현장 운영과 관련된 digitalPresso의 최신 소식과 인사이트를 확인하세요.',
  },
  en: {
    title: 'News | digitalPresso',
    description:
      'Read the latest updates and insights from digitalPresso on construction, safety, and AI-powered field operations.',
  },
  zh: {
    title: '新闻 | digitalPresso',
    description:
      '了解digitalPresso在建筑、安全及AI现场运营方面的最新动态与见解。',
  },
  ja: {
    title: 'ニュース | digitalPresso',
    description:
      '建設・安全・AI現場運用に関するdigitalPressoの最新ニュースとインサイトをご覧ください。',
  },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const safeLocale: AppLocale = isAppLocale(locale) ? locale : 'ko';
  const content = NEWS_META[safeLocale];

  return buildPageMetadata({
    locale: safeLocale,
    path: '/news',
    title: content.title,
    description: content.description,
    image: '/images/news-card-1.png',
  });
}

export default async function NewsPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const { category, search } = await searchParams;
  const t = await getTranslations({ locale, namespace: 'pageHero.news' });

  // category 파라미터가 없거나 유효하지 않으면 '전체'(all)가 기본 탭이다.
  const activeTab: NewsTab = VALID_CATEGORIES.includes(category as NewsCategory)
    ? (category as NewsCategory)
    : 'all';
  const searchQuery = search?.trim() || '';

  const [entities, counts] = await Promise.all([
    getPublishedArticles({
      category: activeTab === 'all' ? undefined : activeTab,
      limit: MAX_ARTICLES,
      offset: 0,
    }),
    getArticleCounts(),
  ]);

  // Cards only need summary fields; drop the article body from the client payload.
  const articles = entities.map((entity) => ({
    ...mapCmsArticleToNewsArticle(entity, locale),
    bodyParagraphs: [],
    bodyImages: [],
  }));

  const company = counts.company ?? 0;
  const construction = counts.construction ?? 0;
  const technology = counts.technology ?? 0;
  const articleCounts = {
    all: company + construction + technology,
    company,
    construction,
    technology,
  };

  return (
    <main>
      <LandingMotion>
        <div className={shared.frame}>
          <PageHero
            variant="news"
            image="/images/pages/news/hero.webp"
            titleId="news-hero-title"
            chip={t('chip')}
            lines={[t('line1'), <span key="grad" className={shared.grad}>{t('line2')}</span>]}
            desc={t.rich('desc', richTags())}
          />
        </div>
        <NewsContent
          key={`${activeTab}:${searchQuery}`}
          articles={articles}
          activeCategory={activeTab}
          articleCounts={articleCounts}
          searchQuery={searchQuery}
        />
      </LandingMotion>
    </main>
  );
}
