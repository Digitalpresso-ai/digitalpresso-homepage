'use client';

import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { useTranslations } from 'next-intl';
import styles from './ScrollTopButton.module.css';

const SHOW_AFTER_PX = 800;

export function ScrollTopButton() {
  const t = useTranslations('landing');
  const [shown, setShown] = useState(false);

  useEffect(() => {
    let ticking = false;
    const update = () => {
      setShown(window.scrollY > SHOW_AFTER_PX);
      ticking = false;
    };
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const scrollTop = () => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  };

  return (
    <button
      type="button"
      className={`${styles.button}${shown ? ` ${styles.shown}` : ''}`}
      aria-label={t('toTop')}
      tabIndex={shown ? 0 : -1}
      onClick={scrollTop}
    >
      <ArrowUp className={styles.icon} strokeWidth={2.2} aria-hidden />
    </button>
  );
}
