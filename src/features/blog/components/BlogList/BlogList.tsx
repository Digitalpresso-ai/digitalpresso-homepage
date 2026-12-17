'use client';

import { useRef, useState, type ReactNode } from 'react';
import { Pager } from '@/src/components/Pager/Pager';
import type { BlogPostSummary } from '../../lib/blogContent';
import { BlogFeaturedPost } from '../BlogFeaturedPost/BlogFeaturedPost';
import { BlogPostCard } from '../BlogPostCard/BlogPostCard';
import styles from './BlogList.module.css';

/** Posts per page; on page 1 the first one is shown large (reference design). */
const PAGE_SIZE = 5;

interface BlogListProps {
  posts: BlogPostSummary[];
  /** Category tab bar, rendered by the server page. */
  nav: ReactNode;
  categoryLabels: Record<string, string>;
  featuredLabel: string;
  readMoreLabel: string;
  emptyLabel: string;
}

export function BlogList({ posts, nav, categoryLabels, featuredLabel, readMoreLabel, emptyLabel }: BlogListProps) {
  const navRef = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(1);

  const pages = Math.max(1, Math.ceil(posts.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const items = posts.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const featured = current === 1 ? items[0] : undefined;
  const gridPosts = featured ? items.slice(1) : items;
  const label = (category: string) => categoryLabels[category] ?? category;

  const goTo = (next: number) => {
    setPage(next);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    navRef.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  };

  return (
    <>
      <div ref={navRef} className={styles.nav}>
        {nav}
      </div>

      {posts.length === 0 ? (
        <p className={styles.empty}>{emptyLabel}</p>
      ) : (
        <div className={styles.list}>
          {featured && (
            <section className={styles.featured}>
              <BlogFeaturedPost
                post={featured}
                categoryLabel={label(featured.category)}
                featuredLabel={featuredLabel}
                readMoreLabel={readMoreLabel}
              />
            </section>
          )}
          {gridPosts.length > 0 && (
            <ul className={styles.grid}>
              {gridPosts.map((post) => (
                <li key={post.id}>
                  <BlogPostCard post={post} categoryLabel={label(post.category)} />
                </li>
              ))}
            </ul>
          )}
          <Pager page={current} pages={pages} onChange={goTo} />
        </div>
      )}
    </>
  );
}
