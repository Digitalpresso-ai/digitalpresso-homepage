import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import shared from './landing.module.css';
import styles from './LandingProducts.module.css';
import { delay, richTags } from './landingUtils';

const PRODUCTS = [
  {
    key: 'dp',
    href: '/products/construction',
    bg: '/images/home/product-dp.webp',
    logo: { src: '/images/home/logo-renamedp-white.webp', width: 900, height: 156, alt: 'RENAME DP' },
  },
  {
    key: 'dx',
    href: '/products/manufacturing',
    bg: '/images/home/product-dx.webp',
    logo: { src: '/images/home/logo-renamedx-white.webp', width: 900, height: 155, alt: 'RENAME DX' },
  },
] as const;

export async function LandingProducts() {
  const t = await getTranslations('landing.products');

  return (
    <section className={styles.products} aria-label={t('label')}>
      {PRODUCTS.map((product, index) => (
        <article key={product.key} className={styles.card} data-r="" style={delay(index * 0.12)}>
          <div className={styles.bg}>
            <Image
              src={product.bg}
              alt=""
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className={styles.bgImg}
            />
          </div>
          <span className={`${shared.chip} ${shared.chipDark}`}>{t(`${product.key}.chip`)}</span>
          <Image
            className={styles.logo}
            src={product.logo.src}
            alt={product.logo.alt}
            width={product.logo.width}
            height={product.logo.height}
            sizes="420px"
          />
          <p className={styles.desc}>{t.rich(`${product.key}.desc`, richTags())}</p>
          <Link className={`${shared.btn} ${shared.btnGhost}`} href={product.href}>
            {t('more')}
            <ArrowRight className={`${shared.ico} ${shared.arrow}`} strokeWidth={2.2} aria-hidden />
          </Link>
        </article>
      ))}
    </section>
  );
}
