'use client';

import { useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Pager } from '@/src/components/Pager/Pager';
import { NewsFilterBar } from '../NewsFilterBar/NewsFilterBar';
import { NewsArticleGrid } from '../NewsArticleGrid/NewsArticleGrid';
import type { NewsArticle, NewsCategory, NewsTab } from '../../types/article.types';
import styles from './NewsContent.module.css';

/** Cards per page (reference design: 3 × 3). */
const PAGE_SIZE = 9;

interface NewsContentProps {
  /** Every published article of the active category, newest first. */
  articles: NewsArticle[];
  activeCategory: NewsTab;
  articleCounts: { all: number; company: number; construction: number; technology: number };
  searchQuery: string;
}

/**
 * The parent keys this component on category + search, so changing either
 * starts again from page 1.
 */
export function NewsContent({ articles, activeCategory, articleCounts, searchQuery }: NewsContentProps) {
  const t = useTranslations('newsPage.hero');
  const barRef = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(1);

  const tagLabels: Record<NewsCategory, string> = {
    company: t('tags.company'),
    construction: t('tags.construction'),
    technology: t('tags.technology'),
  };

  const q = searchQuery.toLowerCase();
  const filtered = q
    ? articles.filter((a) => a.title.toLowerCase().includes(q) || a.description.toLowerCase().includes(q))
    : articles;
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const visible = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const goTo = (next: number) => {
    setPage(next);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    barRef.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  };

  return (
    <div className={styles.content}>
      <div ref={barRef} className={styles.bar}>
        <NewsFilterBar
          activeCategory={activeCategory}
          articleCounts={articleCounts}
          searchQuery={searchQuery}
        />
      </div>
      {/* keyed on page so the cards replay their entrance animation */}
      <div key={current}>
        <NewsArticleGrid
          articles={visible}
          viewButtonText={t('viewButton')}
          emptyText={t('empty')}
          tagLabels={tagLabels}
          showTag={activeCategory === 'all'}
        />
      </div>
      {filtered.length > 0 && (
        <div className={styles.pager}>
          <Pager page={current} pages={pages} onChange={goTo} />
        </div>
      )}
    </div>
  );
}
