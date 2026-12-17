import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import shared from './landing.module.css';
import styles from './LandingWhy.module.css';
import { delay, richTags } from './landingUtils';

const STATS = [
  { key: 'report', value: '90', unit: '%' },
  { key: 'awards', value: '15', unit: '+' },
] as const;

export async function LandingWhy() {
  const t = await getTranslations('landing.why');

  return (
    <section className={styles.why} aria-labelledby="landing-why-title">
      <div className={styles.copy}>
        <span className={`${shared.chip} ${shared.chipGray}`} data-r="">
          {t('chip')}
        </span>
        <h2 className={styles.title} id="landing-why-title" data-r="" style={delay(0.08)}>
          {t('title')}
        </h2>
        <p className={styles.desc} data-r="" style={delay(0.16)}>
          {t.rich('desc', richTags())}
        </p>
        <div className={styles.stats}>
          {STATS.map((stat, i) => (
            <div key={stat.key} className={styles.stat} data-r="" style={delay(0.2 + i * 0.1)}>
              <div className={styles.num}>
                <span data-count={stat.value}>{stat.value}</span>
                <small>{stat.unit}</small>
              </div>
              <div className={styles.bar} />
              <p className={styles.label}>{t(`stats.${stat.key}.label`)}</p>
              <p className={styles.note}>{t(`stats.${stat.key}.note`)}</p>
            </div>
          ))}
        </div>
      </div>
      <div className={styles.media} data-r="" style={delay(0.15)}>
        <Image
          src="/images/home/why.webp"
          alt={t('imageAlt')}
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          className={styles.mediaImg}
        />
      </div>
    </section>
  );
}
