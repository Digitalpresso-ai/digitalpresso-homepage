import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import shared from '@/src/features/home/components/Landing/landing.module.css';
import { delay, richTags } from '@/src/features/home/components/Landing/landingUtils';
import type { ProductConfig } from './productConfig';
import styles from './ProductDetail.module.css';
import { SmoothAnchor } from './SmoothAnchor';

export const FEATURES_ANCHOR_ID = 'features';

export async function ProductHero({ product }: { product: ProductConfig }) {
  const t = await getTranslations(`productDetail.${product.key}.hero`);
  const tc = await getTranslations('productDetail.common');
  const titleId = `${product.key}-hero-title`;
  const { hero } = product;

  return (
    <section className={styles.hero} aria-labelledby={titleId}>
      <div className={styles.heroBg}>
        <Image src={hero.bg} alt="" fill preload sizes="100vw" quality={80} className={styles.heroBgImg} />
      </div>
      <div className={styles.heroGrid}>
        <div className={styles.heroInner}>
          <span className={`${shared.chip} ${shared.chipDark} ${shared.fadeUp}`} style={delay(0.1)}>
            {t('chip')}
          </span>
          <Image
            className={`${styles.heroLogo} ${shared.fadeUp}`}
            style={delay(0.18)}
            src={hero.logo.src}
            alt={product.key === 'dp' ? 'RENAME DP' : 'RENAME DX'}
            width={hero.logo.width}
            height={hero.logo.height}
            sizes="460px"
            preload
          />
          <h1 className={styles.heroTitle} id={titleId}>
            <span className={styles.line}>
              <span style={delay(0.26)}>{t('line1')}</span>
            </span>
            <span className={styles.line}>
              <span style={delay(0.36)}>{t('line2')}</span>
            </span>
            <span className={styles.line}>
              <span className={shared.grad} style={delay(0.46)}>
                {t('line3')}
              </span>
            </span>
          </h1>
          <p className={`${styles.heroDesc} ${shared.fadeUp}`} style={delay(0.7)}>
            {t.rich('desc', richTags())}
          </p>
          <div className={`${styles.heroCta} ${shared.fadeUp}`} style={delay(0.85)}>
            <Link className={`${shared.btn} ${shared.btnPrimary}`} href="/contact">
              {tc('consult')}
              <ArrowRight className={`${shared.ico} ${shared.arrow}`} strokeWidth={2.2} aria-hidden />
            </Link>
            <SmoothAnchor targetId={FEATURES_ANCHOR_ID} className={`${shared.btn} ${shared.btnGhost}`}>
              {tc('viewFeatures')}
              <ArrowRight className={`${shared.ico} ${shared.arrow}`} strokeWidth={2.2} aria-hidden />
            </SmoothAnchor>
          </div>
        </div>
        <div className={`${styles.heroVisual} ${shared.fadeUp}`} style={delay(0.55)} aria-hidden="true">
          <Image
            className={`${styles.heroDash}${product.key === 'dp' ? ` ${styles.heroDashBare}` : ''}`}
            src={hero.dashboard.src}
            alt=""
            width={hero.dashboard.width}
            height={hero.dashboard.height}
            sizes="(max-width: 1024px) 90vw, 50vw"
            preload
          />
          {hero.phone && (
            <Image
              className={styles.heroPhone}
              src={hero.phone.src}
              alt=""
              width={hero.phone.width}
              height={hero.phone.height}
              sizes="(max-width: 1024px) 25vw, 12vw"
            />
          )}
        </div>
      </div>
    </section>
  );
}
