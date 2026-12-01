import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import {
  getPublishedBlogPost,
  getRelatedBlogPosts,
} from '@/backend/article/application/server-facade';
import { articlePublicPath } from '@/backend/article/domain/articleKinds';
import type { ArticleEntity } from '@/backend/article/domain/entities/ArticleEntity';
import { BlogPostDetail } from '@/src/features/blog/components/BlogPostDetail/BlogPostDetail';
import {
  getLocalizedBlogTitle,
  toBlogPostSummary,
} from '@/src/features/blog/lib/blogContent';
import {
  buildPageMetadata,
  isAppLocale,
  localizedPath,
  type AppLocale,
} from '@/lib/seo';
import { getSiteUrl } from '@/lib/site-url';

interface Props {
  params: Promise<{ locale: string; slug: string }>;
}

function toAbsoluteUrl(path: string): string {
  return new URL(path, getSiteUrl()).toString();
}

/** 구글 리치 결과용 BlogPosting 구조화 데이터 */
function buildBlogPostingJsonLd(entity: ArticleEntity, locale: AppLocale) {
  const summary = toBlogPostSummary(entity, locale);
  const url = toAbsoluteUrl(localizedPath(locale, summary.href));
  const image = entity.cover_img_url
    ? toAbsoluteUrl(entity.cover_img_url)
    : toAbsoluteUrl('/images/header-background.png');

  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: summary.title,
    description: summary.description,
    image: [image],
    datePublished: summary.publishedAtIso,
    dateModified: summary.publishedAtIso,
    inLanguage: locale,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    url,
    author: { '@type': 'Organization', name: 'digitalPresso' },
    publisher: {
      '@type': 'Organization',
      name: 'digitalPresso',
      logo: { '@type': 'ImageObject', url: toAbsoluteUrl('/images/header-background.png') },
    },
  };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const safeLocale: AppLocale = isAppLocale(locale) ? locale : 'ko';
  const entity = await getPublishedBlogPost(slug);

  if (!entity) {
    return buildPageMetadata({
      locale: safeLocale,
      path: `/blog/${slug}`,
      title: 'Post Not Found',
      description: '요청한 블로그 글을 찾을 수 없습니다.',
      noIndex: true,
    });
  }

  const summary = toBlogPostSummary(entity, safeLocale);
  const metadata = buildPageMetadata({
    locale: safeLocale,
    path: summary.href,
    title: getLocalizedBlogTitle(entity, safeLocale),
    description: summary.description,
    image: entity.cover_img_url ?? undefined,
  });

  return {
    ...metadata,
    openGraph: {
      ...metadata.openGraph,
      type: 'article',
      publishedTime: summary.publishedAtIso,
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { locale, slug } = await params;
  const safeLocale: AppLocale = isAppLocale(locale) ? locale : 'ko';
  const entity = await getPublishedBlogPost(slug);

  if (!entity) notFound();

  // id 로 들어왔는데 슬러그가 있으면 정식 주소로 보낸다 (중복 URL 방지)
  const canonicalPath = articlePublicPath(entity);
  if (canonicalPath !== `/blog/${slug}`) {
    permanentRedirect(localizedPath(safeLocale, canonicalPath));
  }

  const related = await getRelatedBlogPosts(entity);
  const jsonLd = buildBlogPostingJsonLd(entity, safeLocale);

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
      <BlogPostDetail post={entity} related={related} locale={safeLocale} />
    </main>
  );
}
