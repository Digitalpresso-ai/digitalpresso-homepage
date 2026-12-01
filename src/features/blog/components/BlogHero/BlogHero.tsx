import { getTranslations } from 'next-intl/server';
import styles from './BlogHero.module.css';

export async function BlogHero() {
  const t = await getTranslations('blogPage.hero');

  return (
    <section className={styles.section}>
      <div className={styles.inner}>
        <p className={styles.label}>{t('label')}</p>
        <h1 className={styles.heading}>{t('heading')}</h1>
        <p className={styles.subtitle}>{t('subtitle')}</p>
      </div>
    </section>
  );
}
