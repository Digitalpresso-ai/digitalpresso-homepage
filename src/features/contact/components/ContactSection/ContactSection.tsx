import Image from 'next/image';
import { Mail, MapPin } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import shared from '@/src/features/home/components/Landing/landing.module.css';
import heroStyles from '@/src/features/home/components/Landing/LandingHero.module.css';
import { LandingMotion } from '@/src/features/home/components/Landing/LandingMotion';
import { delay, richTags } from '@/src/features/home/components/Landing/landingUtils';
import { ContactForm } from '../ContactForm/ContactForm';
import styles from './ContactSection.module.css';

/** 문의하기 — dark photo panel with contact details and the glass form (reference ".ct"). */
export async function ContactSection() {
  const t = await getTranslations('contact');

  return (
    <LandingMotion>
      <div className={shared.frame}>
        <section className={styles.section} aria-labelledby="contact-title">
          <div className={styles.bg}>
            <Image src="/images/pages/contact/hero.webp" alt="" fill preload sizes="100vw" quality={80} className={styles.bgImg} />
          </div>
          <div className={styles.grid}>
            <div>
              <span className={`${shared.chip} ${shared.chipDark} ${shared.fadeUp} ${styles.chip}`} style={delay(0.1)}>
                {t('page.chip')}
              </span>
              <h1 className={`${heroStyles.title} ${styles.title}`} id="contact-title">
                <span className={heroStyles.line}>
                  <span style={delay(0.2)}>{t('title')}</span>
                </span>
              </h1>
              <p className={`${styles.lead} ${shared.fadeUp}`} style={delay(0.4)}>
                {t.rich('page.lead', richTags())}
              </p>
              <ul className={`${styles.meta} ${shared.fadeUp}`} style={delay(0.55)}>
                <li>
                  <Mail className={styles.metaIcon} strokeWidth={2} aria-hidden />
                  <a href={`mailto:${t('email')}`}>{t('email')}</a>
                </li>
                <li>
                  <MapPin className={styles.metaIcon} strokeWidth={2} aria-hidden />
                  <span>{t('address')}</span>
                </li>
              </ul>
            </div>
            <ContactForm className={shared.fadeUp} style={delay(0.35)} />
          </div>
        </section>
      </div>
    </LandingMotion>
  );
}
