'use client';

import type { ReactNode } from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import shared from './landing.module.css';
import styles from './LandingVerify.module.css';
import { delay, richTags } from './landingUtils';
import { useCenteredIndex } from './useCenteredIndex';

const CARDS = [
  { key: 'kwater', image: '/images/home/verify-kwater.webp' },
  { key: 'kalis', image: '/images/home/verify-kalis.webp' },
  { key: 'smart', image: '/images/home/verify-smart.webp' },
  {
    key: 'nvidia',
    image: '/images/home/verify-nvidia.webp',
    href: '/news/article/b68062cc-0640-435d-a3b7-732f11572876',
  },
] as const;

export function LandingVerify() {
  const t = useTranslations('landing.verify');
  // Mobile (≤480) turns the grid into a snap scroller: track the centred card.
  const { trackRef, index: current, onScroll } = useCenteredIndex<HTMLDivElement>();
  return (
    <section className={styles.verify} aria-labelledby="landing-verify-title">
      <div className={`${shared.secHead} ${styles.head}`}>
        <span className={`${shared.chip} ${shared.chipLight}`} data-r="">
          {t('chip')}
        </span>
        <h2 className={shared.secTitle} id="landing-verify-title" data-r="" style={delay(0.08)}>
          {t('title')}
        </h2>
        <p className={shared.secDesc} data-r="" style={delay(0.16)}>
          {t('desc')}
        </p>
      </div>

      <div ref={trackRef} className={styles.grid} onScroll={onScroll}>
        {CARDS.map((card, i) => {
          const body: ReactNode = (
            <>
              <Image
                src={card.image}
                alt={t(`cards.${card.key}.imageAlt`)}
                fill
                sizes="(max-width: 480px) 78vw, (max-width: 1024px) 50vw, 25vw"
                className={styles.img}
              />
              <div>
                <div className={styles.meta}>{t(`cards.${card.key}.meta`)}</div>
                <h3 className={styles.title}>{t.rich(`cards.${card.key}.title`, richTags())}</h3>
              </div>
              <p className={styles.desc}>{t.rich(`cards.${card.key}.desc`, richTags())}</p>
            </>
          );
          const style = delay(0.05 + i * 0.07);

          return 'href' in card ? (
            <Link
              key={card.key}
              href={card.href}
              className={`${styles.card} ${styles.cardLink}`}
              data-r=""
              style={style}
            >
              {body}
            </Link>
          ) : (
            <div key={card.key} className={styles.card} data-r="" style={style}>
              {body}
            </div>
          );
        })}
      </div>

      <div className={styles.dots} aria-hidden="true">
        {CARDS.map((card, i) => (
          <i key={card.key} className={i === current ? styles.dotOn : undefined} />
        ))}
      </div>
    </section>
  );
}
