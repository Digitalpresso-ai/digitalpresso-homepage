import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import type { ArticleEntity } from '@/backend/article/domain/entities/ArticleEntity';
import { BLOG_CATEGORIES } from '@/backend/article/domain/articleKinds';
import {
  buildTableOfContents,
  estimateReadingMinutes,
  formatBlogDate,
  getLocalizedBlogContent,
  getLocalizedBlogTitle,
  stripInlineImageSizing,
  toBlogPostSummary,
} from '../../lib/blogContent';
import { BlogToc } from '../BlogToc/BlogToc';
import { BlogShareButton } from '../BlogShareButton/BlogShareButton';
import { BlogCta } from '../BlogCta/BlogCta';
import { BlogPostCard } from '../BlogPostCard/BlogPostCard';
import styles from './BlogPostDetail.module.css';

interface BlogPostDetailProps {
  post: ArticleEntity;
  related: ArticleEntity[];
  locale: string;
}

/** 목차는 소제목이 2개 이상일 때만 보여준다 */
const MIN_TOC_ITEMS = 2;

export async function BlogPostDetail({ post, related, locale }: BlogPostDetailProps) {
  const t = await getTranslations('blogPage');

  const title = getLocalizedBlogTitle(post, locale);
  const rawContent = getLocalizedBlogContent(post, locale);
  const { html, toc } = buildTableOfContents(stripInlineImageSizing(rawContent));
  const readingMinutes = estimateReadingMinutes(rawContent, locale);
  const createdAt = new Date(post.created_at);
  const isKnownCategory = (BLOG_CATEGORIES as readonly string[]).includes(post.category);
  const categoryLabel = isKnownCategory ? t(`tabs.${post.category}`) : post.category;
  const showToc = toc.length >= MIN_TOC_ITEMS;

  return (
    <article className={styles.article}>
      <header className={styles.header}>
        <nav className={styles.breadcrumb} aria-label="Breadcrumb">
          <Link href="/blog">Blog</Link>
          {isKnownCategory && (
            <>
              <span aria-hidden="true">/</span>
              <Link href={{ pathname: '/blog', query: { category: post.category } }}>
                {categoryLabel}
              </Link>
            </>
          )}
        </nav>
        <h1 className={styles.title}>{title}</h1>
        <div className={styles.metaRow}>
          <p className={styles.meta}>
            <span className={styles.author}>{t('author')}</span>
            <span aria-hidden="true">·</span>
            <time dateTime={createdAt.toISOString()}>{formatBlogDate(createdAt, locale)}</time>
            <span aria-hidden="true">·</span>
            <span>{t('readingTime', { minutes: readingMinutes })}</span>
          </p>
          <BlogShareButton label={t('detail.share')} copiedLabel={t('detail.copied')} />
        </div>
      </header>

      {post.cover_img_url && (
        <div className={styles.cover}>
          <Image
            src={post.cover_img_url}
            alt={title}
            fill
            priority
            className={styles.coverImage}
            sizes="(max-width: 1279px) 100vw, 1080px"
          />
        </div>
      )}

      <div className={`${styles.layout} ${showToc ? styles.layoutWithToc : ''}`}>
        {showToc && (
          <aside className={styles.tocColumn}>
            <BlogToc items={toc} title={t('detail.toc')} />
          </aside>
        )}
        <div className={styles.content} dangerouslySetInnerHTML={{ __html: html }} />
      </div>

      <div className={styles.footer}>
        <BlogCta />

        {related.length > 0 && (
          <section className={styles.related}>
            <h2 className={styles.relatedTitle}>{t('detail.related')}</h2>
            <ul className={styles.relatedGrid}>
              {related.map((entity) => {
                const summary = toBlogPostSummary(entity, locale);
                return (
                  <li key={summary.id}>
                    <BlogPostCard post={summary} categoryLabel={categoryLabel} />
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        <Link href="/blog" className={styles.backLink}>
          <span aria-hidden="true">← </span>
          {t('detail.backToList')}
        </Link>
      </div>
    </article>
  );
}
