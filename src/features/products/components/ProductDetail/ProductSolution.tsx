'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import shared from '@/src/features/home/components/Landing/landing.module.css';
import { delay, richTags } from '@/src/features/home/components/Landing/landingUtils';
import { useCenteredIndex } from '@/src/features/home/components/Landing/useCenteredIndex';
import type { ProductConfig } from './productConfig';
import styles from './ProductDetail.module.css';

/**
 * DX: five phone screens in a row ("flow").
 * DP: three cards with wide screenshots ("steps").
 * Both become a snap scroller with dots on narrow screens.
 */
export function ProductSolution({ product }: { product: ProductConfig }) {
  const t = useTranslations(`productDetail.${product.key}.solution`);
  const tc = useTranslations('productDetail.common');
  const { trackRef, index, onScroll } = useCenteredIndex<HTMLOListElement>();
  const titleId = `${product.key}-solution-title`;
  const isFlow = product.solution.kind === 'flow';

  return (
    <section className={styles.solution} aria-labelledby={titleId}>
      <div className={shared.secHead}>
        <span className={`${shared.chip} ${shared.chipLight}`} data-r="">
          {tc('solutionChip')}
        </span>
        <h2 className={shared.secTitle} id={titleId} data-r="" style={delay(0.08)}>
          {t.rich('title', richTags())}
        </h2>
        <p className={`${shared.secDesc} ${styles.secDesc}`} data-r="" style={delay(0.16)}>
          {t.rich('desc', richTags())}
        </p>
      </div>

      <ol ref={trackRef} className={isFlow ? styles.flow : styles.steps} onScroll={onScroll}>
        {product.solution.images.map((image, i) => {
          const n = i + 1;
          return (
            <li key={n} className={isFlow ? styles.flowStep : styles.step} data-r="" style={delay(0.05 + i * 0.07)}>
              <div className={isFlow ? styles.flowPhone : styles.stepImg}>
                <Image
                  src={image.src}
                  alt={t(`steps.${n}.imageAlt`)}
                  width={image.width}
                  height={image.height}
                  sizes={isFlow ? '(max-width: 768px) 45vw, 240px' : '(max-width: 768px) 80vw, 33vw'}
                />
              </div>
              <span className={styles.stepNum}>{n}</span>
              <h3>{t(`steps.${n}.title`)}</h3>
              <p>{t.rich(`steps.${n}.desc`, richTags())}</p>
            </li>
          );
        })}
      </ol>

      <div className={styles.dots} aria-hidden="true">
        {product.solution.images.map((image, i) => (
          <i key={image.src} className={i === index ? styles.dotOn : undefined} />
        ))}
      </div>
    </section>
  );
}
