import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import {
  getBlogPostCounts,
  getPublishedBlogPosts,
} from '@/backend/article/application/server-facade';
import { BLOG_CATEGORIES, type BlogCategoryValue } from '@/backend/article/domain/articleKinds';
import shared from '@/src/features/home/components/Landing/landing.module.css';
import { LandingMotion } from '@/src/features/home/components/Landing/LandingMotion';
import { PageHero } from '@/src/features/home/components/Landing/PageHero';
import { richTags } from '@/src/features/home/components/Landing/landingUtils';
import { BlogList } from '@/src/features/blog/components/BlogList/BlogList';
import {
  BlogCategoryNav,
  type BlogTab,
} from '@/src/features/blog/components/BlogCategoryNav/BlogCategoryNav';
import { toBlogPostSummary } from '@/src/features/blog/lib/blogContent';
import { buildPageMetadata, isAppLocale, type AppLocale } from '@/lib/seo';
import styles from './BlogPage.module.css';

interface Props {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ category?: string }>;
}

/** 서비스 소개 블로그는 글 수가 많지 않으므로 한 번에 렌더링한다. */
const MAX_POSTS = 60;

function isBlogCategory(value: unknown): value is BlogCategoryValue {
  return typeof value === 'string' && (BLOG_CATEGORIES as readonly string[]).includes(value);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const safeLocale: AppLocale = isAppLocale(locale) ? locale : 'ko';
  const t = await getTranslations({ locale: safeLocale, namespace: 'blogPage.meta' });

  return buildPageMetadata({
    locale: safeLocale,
    path: '/blog',
    title: t('title'),
    description: t('description'),
  });
}

export default async function BlogPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const { category } = await searchParams;
  const t = await getTranslations({ locale, namespace: 'blogPage' });

  const activeTab: BlogTab = isBlogCategory(category) ? category : 'all';

  const [entities, rawCounts] = await Promise.all([
    getPublishedBlogPosts({
      category: activeTab === 'all' ? undefined : activeTab,
      limit: MAX_POSTS,
    }),
    getBlogPostCounts(),
  ]);

  const counts = {
    all: BLOG_CATEGORIES.reduce((sum, value) => sum + (rawCounts[value] ?? 0), 0),
    ...Object.fromEntries(BLOG_CATEGORIES.map((value) => [value, rawCounts[value] ?? 0])),
  } as Record<BlogTab, number>;

  const posts = entities.map((entity) => toBlogPostSummary(entity, locale));
  const th = await getTranslations({ locale, namespace: 'pageHero.blog' });
  const categoryLabels = Object.fromEntries(
    BLOG_CATEGORIES.map((value) => [value, t(`tabs.${value}`)]),
  ) as Record<string, string>;

  return (
    <main className={styles.main}>
      <LandingMotion>
        <div className={shared.frame}>
          <PageHero
            variant="blog"
            image="/images/pages/blog/hero.webp"
            titleId="blog-hero-title"
            chip={th('chip')}
            lines={[th('line1'), <span key="grad" className={shared.grad}>{th('line2')}</span>]}
            desc={th.rich('desc', richTags())}
          />
        </div>
        <div className={styles.inner}>
          <BlogList
            key={activeTab}
            posts={posts}
            nav={<BlogCategoryNav activeTab={activeTab} counts={counts} />}
            categoryLabels={categoryLabels}
            featuredLabel={t('featured')}
            readMoreLabel={t('readMore')}
            emptyLabel={t('empty')}
          />
        </div>
      </LandingMotion>
    </main>
  );
}
