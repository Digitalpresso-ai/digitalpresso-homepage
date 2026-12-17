import { Cloud, Glasses, Server } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import shared from '@/src/features/home/components/Landing/landing.module.css';
import { delay, richTags } from '@/src/features/home/components/Landing/landingUtils';
import type { ProductKey } from './productConfig';
import styles from './ProductDetail.module.css';

const PLANS = [
  { key: 'core', Icon: Cloud },
  { key: 'edge', Icon: Server, recommended: true },
  { key: 'glasses', Icon: Glasses },
] as const;

const ITEM_COUNT = 4;

export async function ProductAdoption({ productKey }: { productKey: ProductKey }) {
  const t = await getTranslations('productDetail.common.adoption');
  const titleId = `${productKey}-adoption-title`;

  return (
    <section className={styles.section} aria-labelledby={titleId}>
      <div className={shared.secHead}>
        <span className={`${shared.chip} ${shared.chipGray}`} data-r="">
          {t('chip')}
        </span>
        <h2 className={shared.secTitle} id={titleId} data-r="" style={delay(0.08)}>
          {t.rich('title', richTags())}
        </h2>
        <p className={`${shared.secDesc} ${styles.secDesc}`} data-r="" style={delay(0.16)}>
          {t.rich('desc', richTags())}
        </p>
      </div>
      <div className={styles.planGrid}>
        {PLANS.map(({ key, Icon, ...plan }, i) => (
          <article
            key={key}
            className={`${styles.planCard}${'recommended' in plan ? ` ${styles.planPick}` : ''}`}
            data-r=""
            style={delay(0.05 + i * 0.07)}
          >
            <span className={styles.planIcon}>
              <Icon strokeWidth={1.9} aria-hidden />
            </span>
            <span className={styles.planEn}>{t(`plans.${key}.en`)}</span>
            <h3>{t(`plans.${key}.title`)}</h3>
            <p className={styles.planDesc}>{t(`plans.${key}.desc`)}</p>
            <ul>
              {Array.from({ length: ITEM_COUNT }, (_, j) => (
                <li key={j}>{t(`plans.${key}.items.${j + 1}`)}</li>
              ))}
            </ul>
            <div className={styles.planFit}>
              <span>{t('fitLabel')}</span>
              <b>{t(`plans.${key}.fit`)}</b>
            </div>
          </article>
        ))}
      </div>
      <p className={styles.planNote} data-r="">
        {t('note')}
      </p>
    </section>
  );
}
