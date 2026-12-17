'use client';

import { useRef, useState } from 'react';
import { ArrowDownToLine, ArrowRight, BookOpen, Mail } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { BrochureModal } from '../BrochureModal/BrochureModal';
import shared from './landing.module.css';
import styles from './LandingCta.module.css';
import { delay } from './landingUtils';

export function LandingCta() {
  const t = useTranslations('landing.cta');
  const sectionRef = useRef<HTMLElement>(null);
  const [brochureOpen, setBrochureOpen] = useState(false);

  // Glow follows the pointer (CSS vars only, no re-render).
  const handlePointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const el = sectionRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    el.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  return (
    <>
      <section
        ref={sectionRef}
        className={styles.cta}
        aria-labelledby="landing-cta-title"
        onPointerMove={handlePointerMove}
      >
        <span className={styles.glow} aria-hidden="true" />
        <h2 className={styles.title} id="landing-cta-title" data-r="">
          {t('title')}
        </h2>
        <p className={styles.desc} data-r="" style={delay(0.08)}>
          {t('desc')}
        </p>
        <div className={styles.grid}>
          <div className={styles.card} data-r="" style={delay(0.12)}>
            <span className={styles.icon}>
              <Mail strokeWidth={2} aria-hidden />
            </span>
            <h3 className={styles.cardTitle}>{t('contact.title')}</h3>
            <p className={styles.cardDesc}>{t('contact.desc')}</p>
            <Link className={`${shared.btn} ${shared.btnGhost}`} href="/contact">
              {t('contact.button')}
              <ArrowRight className={`${shared.ico} ${shared.arrow}`} strokeWidth={2.2} aria-hidden />
            </Link>
          </div>
          <div className={styles.card} data-r="" style={delay(0.2)}>
            <span className={styles.icon}>
              <BookOpen strokeWidth={2} aria-hidden />
            </span>
            <h3 className={styles.cardTitle}>{t('brochure.title')}</h3>
            <p className={styles.cardDesc}>{t('brochure.desc')}</p>
            <button
              type="button"
              className={`${shared.btn} ${shared.btnGhost}`}
              aria-haspopup="dialog"
              onClick={() => setBrochureOpen(true)}
            >
              {t('brochure.button')}
              <ArrowDownToLine className={`${shared.ico} ${shared.down}`} strokeWidth={2.2} aria-hidden />
            </button>
          </div>
        </div>
      </section>

      {/* Outside the section: its isolation/overflow would trap the fixed overlay. */}
      <BrochureModal open={brochureOpen} onClose={() => setBrochureOpen(false)} />
    </>
  );
}
