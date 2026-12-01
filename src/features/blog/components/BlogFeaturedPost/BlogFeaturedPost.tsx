import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import type { BlogPostSummary } from '../../lib/blogContent';
import styles from './BlogFeaturedPost.module.css';

interface BlogFeaturedPostProps {
  post: BlogPostSummary;
  categoryLabel: string;
  featuredLabel: string;
  readMoreLabel: string;
}

/** 목록 최상단의 대표 글 (고정글이 있으면 고정글, 없으면 최신 글) */
export function BlogFeaturedPost({
  post,
  categoryLabel,
  featuredLabel,
  readMoreLabel,
}: BlogFeaturedPostProps) {
  return (
    <Link href={post.href} className={styles.card}>
      <div className={styles.imageWrapper}>
        {post.coverImageUrl ? (
          <Image
            src={post.coverImageUrl}
            alt=""
            fill
            priority
            className={styles.image}
            sizes="(max-width: 1023px) 100vw, 640px"
          />
        ) : (
          <div className={styles.imagePlaceholder} />
        )}
      </div>
      <div className={styles.body}>
        <div className={styles.labels}>
          <span className={styles.featured}>{featuredLabel}</span>
          <span className={styles.category}>{categoryLabel}</span>
        </div>
        <h2 className={styles.title}>{post.title}</h2>
        <p className={styles.description}>{post.description}</p>
        <div className={styles.footer}>
          <time className={styles.date} dateTime={post.publishedAtIso}>
            {post.publishedAt}
          </time>
          <span className={styles.readMore}>
            {readMoreLabel}
            <span aria-hidden="true"> →</span>
          </span>
        </div>
      </div>
    </Link>
  );
}
