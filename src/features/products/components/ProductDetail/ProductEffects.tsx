import { getTranslations } from 'next-intl/server';
import shared from '@/src/features/home/components/Landing/landing.module.css';
import { delay, richTags } from '@/src/features/home/components/Landing/landingUtils';
import type { ProductConfig } from './productConfig';
import styles from './ProductDetail.module.css';

export async function ProductEffects({ product }: { product: ProductConfig }) {
  const t = await getTranslations(`productDetail.${product.key}.effects`);
  const tc = await getTranslations('productDetail.common');
  const titleId = `${product.key}-effects-title`;

  return (
    <section className={styles.effects} aria-labelledby={titleId}>
      <div className={shared.secHead}>
        <span className={`${shared.chip} ${shared.chipDark}`} data-r="">
          {tc('effectsChip')}
        </span>
        <h2 className={shared.secTitle} id={titleId} data-r="" style={delay(0.08)}>
          {t.rich('title', richTags())}
        </h2>
        <p className={`${shared.secDesc} ${styles.secDesc}`} data-r="" style={delay(0.16)}>
          {t.rich('desc', richTags())}
        </p>
      </div>
      <div className={styles.effectGrid}>
        {product.effects.map((value, i) => {
          const n = i + 1;
          return (
            <div key={n} className={styles.effectCard} data-r="" style={delay(0.05 + i * 0.07)}>
              <span className={styles.effectCategory}>{t(`cards.${n}.category`)}</span>
              <div className={styles.effectNum}>
                <span data-count={value}>{value}</span>
                <small>%</small>
              </div>
              <h3>{t(`cards.${n}.title`)}</h3>
              <p>{t(`cards.${n}.desc`)}</p>
            </div>
          );
        })}
      </div>
      <p className={styles.effectsNote} data-r="">
        {t('note')}
      </p>
    </section>
  );
}
