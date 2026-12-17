'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import styles from './Pager.module.css';

interface PagerProps {
  page: number;
  pages: number;
  onChange: (page: number) => void;
}

/** Compact "‹ 1/2 ›" pagination used by the news and blog lists. */
export function Pager({ page, pages, onChange }: PagerProps) {
  const t = useTranslations('common.pager');
  if (pages < 1) return null;

  return (
    <nav className={styles.pager} aria-label={t('label')}>
      <button
        type="button"
        className={styles.button}
        aria-label={t('prev')}
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
      >
        <ChevronLeft strokeWidth={2.2} aria-hidden />
      </button>
      <span className={styles.num} aria-live="polite">
        <b>{page}</b>
        <span>/{pages}</span>
      </span>
      <button
        type="button"
        className={styles.button}
        aria-label={t('next')}
        disabled={page >= pages}
        onClick={() => onChange(page + 1)}
      >
        <ChevronRight strokeWidth={2.2} aria-hidden />
      </button>
    </nav>
  );
}
