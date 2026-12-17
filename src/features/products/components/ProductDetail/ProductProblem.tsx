import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import shared from '@/src/features/home/components/Landing/landing.module.css';
import { delay, richTags } from '@/src/features/home/components/Landing/landingUtils';
import type { ProductConfig } from './productConfig';
import styles from './ProductDetail.module.css';

export async function ProductProblem({ product }: { product: ProductConfig }) {
  const t = await getTranslations(`productDetail.${product.key}.problem`);
  const tc = await getTranslations('productDetail.common');
  const titleId = `${product.key}-problem-title`;

  return (
    <section className={styles.section} aria-labelledby={titleId}>
      <div className={shared.secHead}>
        <span className={`${shared.chip} ${shared.chipGray}`} data-r="">
          {tc('problemChip')}
        </span>
        <h2 className={shared.secTitle} id={titleId} data-r="" style={delay(0.08)}>
          {t.rich('title', richTags())}
        </h2>
        <p className={`${shared.secDesc} ${styles.secDesc}`} data-r="" style={delay(0.16)}>
          {t.rich('desc', richTags())}
        </p>
      </div>
      <div className={styles.problemGrid}>
        {product.problemImages.map((image, i) => {
          const n = i + 1;
          return (
            <article key={n} className={styles.problemCard} data-r="" style={delay(0.05 + i * 0.07)}>
              <div className={styles.problemMedia}>
                <Image
                  src={image.src}
                  alt={t(`cards.${n}.imageAlt`)}
                  fill
                  sizes="(max-width: 480px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className={styles.problemImg}
                />
                <span className={styles.problemTag}>{tc('problemTag', { n })}</span>
                <q className={styles.problemQuote}>{t(`cards.${n}.quote`)}</q>
              </div>
              <div className={styles.problemBody}>
                <h3>{t(`cards.${n}.title`)}</h3>
                <p>{t(`cards.${n}.desc`)}</p>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
