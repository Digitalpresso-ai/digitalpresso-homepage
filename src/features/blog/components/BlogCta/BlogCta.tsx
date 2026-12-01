import { getTranslations } from 'next-intl/server';
import TrackedLink from '@/components/analytics/TrackedLink';
import styles from './BlogCta.module.css';

/** 글 하단 도입 문의 배너 */
export async function BlogCta() {
  const t = await getTranslations('blogPage.detail');

  return (
    <aside className={styles.cta}>
      <div className={styles.text}>
        <p className={styles.title}>{t('ctaTitle')}</p>
        <p className={styles.description}>{t('ctaDescription')}</p>
      </div>
      <TrackedLink href="/contact" className={styles.button} location="blog_post">
        {t('ctaButton')}
      </TrackedLink>
    </aside>
  );
}
