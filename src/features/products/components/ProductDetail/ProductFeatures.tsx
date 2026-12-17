'use client';

import { useRef, useState, type KeyboardEvent } from 'react';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import shared from '@/src/features/home/components/Landing/landing.module.css';
import { delay, richTags } from '@/src/features/home/components/Landing/landingUtils';
import type { ProductConfig } from './productConfig';
import styles from './ProductDetail.module.css';

/**
 * "맞춤 구성하기" button under each feature tab. Hidden until its destination
 * page is ready — set to true to show it again (links to /contact for now).
 */
const SHOW_CUSTOMIZE_BUTTON = false;

const SHOT_CLASS = {
  screen: styles.shot,
  tablet: `${styles.shot} ${styles.shotTablet}`,
  full: `${styles.shot} ${styles.shotFull}`,
} as const;

export function ProductFeatures({ product, anchorId }: { product: ProductConfig; anchorId: string }) {
  const t = useTranslations(`productDetail.${product.key}.features`);
  const tc = useTranslations('productDetail.common');
  const [active, setActive] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const count = product.features.length;
  const titleId = `${product.key}-features-title`;
  const idFor = (kind: 'tab' | 'panel', i: number) => `${product.key}-${kind}-${i + 1}`;

  // Roving tablist: arrows / Home / End move selection and focus.
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const target = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: count - 1 }[e.key];
    if (target === undefined) return;
    e.preventDefault();
    const next = (target + count) % count;
    setActive(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <section id={anchorId} className={`${styles.section} ${styles.features}`} aria-labelledby={titleId}>
      <div className={shared.secHead}>
        <span className={`${shared.chip} ${shared.chipGray}`} data-r="">
          {tc('featuresChip')}
        </span>
        <h2 className={shared.secTitle} id={titleId} data-r="" style={delay(0.08)}>
          {t.rich('title', richTags())}
        </h2>
      </div>

      <div className={styles.tabs} role="tablist" aria-label={tc('featuresLabel')} data-r="" style={delay(0.16)}>
        {product.features.map((_, i) => (
          <button
            key={i}
            ref={(el) => {
              tabRefs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={idFor('tab', i)}
            aria-controls={idFor('panel', i)}
            aria-selected={i === active}
            tabIndex={i === active ? 0 : -1}
            className={styles.tab}
            onClick={() => setActive(i)}
            onKeyDown={(e) => onKeyDown(e, i)}
          >
            {t(`tabs.${i + 1}.tab`)}
          </button>
        ))}
      </div>

      <div className={styles.panels} data-r="" style={delay(0.2)}>
        {product.features.map((shot, i) => {
          const n = i + 1;
          const on = i === active;
          return (
            <div
              key={i}
              role="tabpanel"
              id={idFor('panel', i)}
              aria-labelledby={idFor('tab', i)}
              hidden={!on}
              className={`${styles.panel}${on ? ` ${styles.panelOn}` : ''}`}
            >
              <div className={styles.panelText}>
                <span className={styles.panelEyebrow}>{t(`tabs.${n}.eyebrow`)}</span>
                <h3>{t.rich(`tabs.${n}.title`, richTags())}</h3>
                <p>{t(`tabs.${n}.desc`)}</p>
                {SHOW_CUSTOMIZE_BUTTON && (
                  <Link className={`${shared.btn} ${shared.btnBlue}`} href="/contact">
                    {tc('customize')}
                    <ArrowRight className={`${shared.ico} ${shared.arrow}`} strokeWidth={2.2} aria-hidden />
                  </Link>
                )}
              </div>
              <div className={`${SHOT_CLASS[shot.kind]}${'phone' in shot && shot.phone ? ` ${styles.shotWithPhone}` : ''}`}>
                <Image
                  className={styles.shotImg}
                  src={shot.image.src}
                  alt={t(`tabs.${n}.imageAlt`)}
                  width={shot.image.width}
                  height={shot.image.height}
                  sizes="(max-width: 1024px) 92vw, 55vw"
                />
                {'phone' in shot && shot.phone && (
                  <Image
                    className={styles.shotPhone}
                    src={shot.phone.src}
                    alt=""
                    aria-hidden
                    width={shot.phone.width}
                    height={shot.phone.height}
                    sizes="(max-width: 1024px) 25vw, 13vw"
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
