import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import type { BlogPostSummary } from '../../lib/blogContent';
import styles from './BlogPostCard.module.css';

interface BlogPostCardProps {
  post: BlogPostSummary;
  categoryLabel: string;
}

export function BlogPostCard({ post, categoryLabel }: BlogPostCardProps) {
  return (
    <Link href={post.href} className={styles.card}>
      <div className={styles.imageWrapper}>
        {post.coverImageUrl ? (
          <Image
            src={post.coverImageUrl}
            alt=""
            fill
            className={styles.image}
            sizes="(max-width: 799px) 100vw, (max-width: 1279px) 50vw, 400px"
          />
        ) : (
          <div className={styles.imagePlaceholder} />
        )}
      </div>
      <div className={styles.body}>
        <span className={styles.category}>{categoryLabel}</span>
        <h3 className={styles.title}>{post.title}</h3>
        <p className={styles.description}>{post.description}</p>
        <time className={styles.date} dateTime={post.publishedAtIso}>
          {post.publishedAt}
        </time>
      </div>
    </Link>
  );
}
