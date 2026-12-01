import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import {
  getBlogPostCounts,
  getPublishedBlogPosts,
} from '@/backend/article/application/server-facade';
import { BLOG_CATEGORIES, type BlogCategoryValue } from '@/backend/article/domain/articleKinds';
import { BlogHero } from '@/src/features/blog/components/BlogHero/BlogHero';
import {
  BlogCategoryNav,
  type BlogTab,
} from '@/src/features/blog/components/BlogCategoryNav/BlogCategoryNav';
import { BlogFeaturedPost } from '@/src/features/blog/components/BlogFeaturedPost/BlogFeaturedPost';
import { BlogPostCard } from '@/src/features/blog/components/BlogPostCard/BlogPostCard';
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
  const categoryLabel = (value: string) =>
    isBlogCategory(value) ? t(`tabs.${value}`) : value;

  // '전체' 탭에서만 첫 글(고정글 우선)을 크게 보여준다.
  const featured = activeTab === 'all' ? posts[0] : undefined;
  const gridPosts = featured ? posts.slice(1) : posts;

  return (
    <main className={styles.main}>
      <BlogHero />
      <div className={styles.inner}>
        <BlogCategoryNav activeTab={activeTab} counts={counts} />

        {posts.length === 0 ? (
          <p className={styles.empty}>{t('empty')}</p>
        ) : (
          <>
            {featured && (
              <section className={styles.featured}>
                <BlogFeaturedPost
                  post={featured}
                  categoryLabel={categoryLabel(featured.category)}
                  featuredLabel={t('featured')}
                  readMoreLabel={t('readMore')}
                />
              </section>
            )}
            {gridPosts.length > 0 && (
              <ul className={styles.grid}>
                {gridPosts.map((post) => (
                  <li key={post.id}>
                    <BlogPostCard post={post} categoryLabel={categoryLabel(post.category)} />
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </main>
  );
}
