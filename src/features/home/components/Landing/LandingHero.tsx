import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import shared from './landing.module.css';
import styles from './LandingHero.module.css';
import { delay, richTags } from './landingUtils';

export async function LandingHero() {
  const t = await getTranslations('landing.hero');

  return (
    <section className={styles.hero} aria-labelledby="landing-hero-title">
      <div className={styles.bg}>
        <Image
          src="/images/home/hero.webp"
          alt=""
          fill
          preload
          sizes="100vw"
          quality={80}
          className={styles.bgImg}
        />
      </div>
      <div className={styles.scan} aria-hidden="true" />
      <div className={styles.inner}>
        <span className={`${shared.chip} ${shared.chipDark} ${shared.fadeUp}`} style={delay(0.1)}>
          {t('chip')}
        </span>
        <h1 className={styles.title} id="landing-hero-title">
          <span className={styles.line}>
            <span style={delay(0.2)}>{t('line1')}</span>
          </span>
          <span className={styles.line}>
            <span style={delay(0.32)}>{t('line2')}</span>
          </span>
          <span className={styles.line}>
            <span className={shared.grad} style={delay(0.44)}>
              {t('line3')}
            </span>
          </span>
        </h1>
        <p className={`${styles.desc} ${shared.fadeUp}`} style={delay(0.7)}>
          {t.rich('desc', richTags())}
        </p>
        <div className={`${styles.cta} ${shared.fadeUp}`} style={delay(0.85)}>
          <Link className={`${shared.btn} ${shared.btnPrimary}`} href="/contact">
            {t('cta')}
            <ArrowRight className={`${shared.ico} ${shared.arrow}`} strokeWidth={2.2} aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}
