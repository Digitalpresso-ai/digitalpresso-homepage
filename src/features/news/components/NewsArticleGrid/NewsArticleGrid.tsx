'use client';

import { NewsArticleCard } from '../NewsArticleCard/NewsArticleCard';
import type { NewsArticle, NewsCategory } from '../../types/article.types';
import styles from './NewsArticleGrid.module.css';

interface NewsArticleGridProps {
  articles: NewsArticle[];
  viewButtonText: string;
  emptyText: string;
  tagLabels: Record<NewsCategory, string>;
  /** 카드에 카테고리 태그를 노출할지 여부 ('전체' 탭에서만 true) */
  showTag: boolean;
}

export function NewsArticleGrid({
  articles,
  viewButtonText,
  emptyText,
  tagLabels,
  showTag,
}: NewsArticleGridProps) {
  if (articles.length === 0) {
    return <p className={styles.empty}>{emptyText}</p>;
  }

  return (
    <div className={styles.gridWrapper}>
      <div className={styles.grid}>
        {articles.map((article) => (
          <NewsArticleCard
            key={article.id}
            article={article}
            viewButtonText={viewButtonText}
            tagLabels={tagLabels}
            showTag={showTag}
          />
        ))}
      </div>
    </div>
  );
}
