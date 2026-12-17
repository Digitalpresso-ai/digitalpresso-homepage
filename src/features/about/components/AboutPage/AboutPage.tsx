import Image from 'next/image';
import { ChartLine, Network, Wrench } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import shared from '@/src/features/home/components/Landing/landing.module.css';
import { LandingMotion } from '@/src/features/home/components/Landing/LandingMotion';
import { PageHero } from '@/src/features/home/components/Landing/PageHero';
import { ScrollTopButton } from '@/src/features/home/components/Landing/ScrollTopButton';
import { delay, richTags } from '@/src/features/home/components/Landing/landingUtils';
import styles from './AboutPage.module.css';

/** Overview stats: the founding year is static, the rest count up. */
const STATS = [
  { value: '2024', count: false },
  { value: '2', count: true },
  { value: '15', count: true },
  { value: '7', count: true },
];
const JOURNEY_STEPS = 4;
const VISION_ICONS = [Network, Wrench, ChartLine];
const DIVISIONS = 2;
const UNITS = 3;
const UNIT_ITEMS = 4;
const OFFICE_PHOTOS = [
  { src: '/images/pages/about/office.webp', className: styles.photoOffice },
  { src: '/images/pages/about/lounge.webp', className: undefined },
  { src: '/images/pages/about/meeting.webp', className: undefined },
  { src: '/images/pages/about/testbed.webp', className: styles.photoTest },
];
const HISTORY: Record<string, number> = { '2026': 14, '2025': 3, '2024': 3 };
const range = (n: number) => Array.from({ length: n }, (_, i) => i + 1);

export async function AboutPage() {
  const t = await getTranslations('about');
  const rich = richTags();

  return (
    <LandingMotion>
      <div className={shared.frame}>
        <PageHero
          variant="about"
          image="/images/pages/about/hero.webp"
          titleId="about-hero-title"
          chip={t('hero.chip')}
          lines={[t('hero.line1'), t.rich('hero.line2', rich)]}
          desc={t.rich('hero.desc', rich)}
        />
      </div>

      {/* Overview */}
      <section className={`${styles.wrap} ${styles.overview}`} aria-labelledby="about-overview-title">
        <div>
          <span className={`${shared.chip} ${shared.chipGray}`} data-r="">
            {t('overview.chip')}
          </span>
          <h2 className={styles.h2} id="about-overview-title" data-r="" style={delay(0.08)}>
            {t.rich('overview.title', rich)}
          </h2>
          <p className={styles.lead} data-r="" style={delay(0.16)}>
            {t.rich('overview.lead1', rich)}
          </p>
          <p className={styles.lead} data-r="" style={delay(0.22)}>
            {t.rich('overview.lead2', rich)}
          </p>
        </div>
        <div className={styles.stats}>
          {STATS.map((stat, i) => {
            const n = i + 1;
            const unit = t(`overview.stats.${n}.unit`);
            return (
              <div key={n} className={styles.stat} data-r="" style={delay(0.1 + i * 0.06)}>
                <div className={styles.statNum}>
                  {stat.count ? <span data-count={stat.value}>{stat.value}</span> : stat.value}
                  {unit && <small>{unit}</small>}
                </div>
                <h3>{t(`overview.stats.${n}.title`)}</h3>
                <p>{t(`overview.stats.${n}.desc`)}</p>
              </div>
            );
          })}
        </div>
      </section>

      <div className={`${shared.frame} ${shared.frameFlush}`}>
        {/* Journey */}
        <section className={styles.panel} aria-labelledby="about-journey-title">
          <div className={shared.secHead}>
            <span className={`${shared.chip} ${shared.chipLight}`} data-r="">
              {t('journey.chip')}
            </span>
            <h2 className={shared.secTitle} id="about-journey-title" data-r="" style={delay(0.08)}>
              {t.rich('journey.title', rich)}
            </h2>
            <p className={shared.secDesc} data-r="" style={delay(0.16)}>
              {t('journey.desc')}
            </p>
          </div>
          <ol className={styles.path}>
            {range(JOURNEY_STEPS).map((n) => (
              <li
                key={n}
                className={`${styles.step}${n === JOURNEY_STEPS ? ` ${styles.stepNext}` : ''}`}
                data-r=""
                style={delay(0.05 + (n - 1) * 0.08)}
              >
                <span className={styles.stepYear}>{t(`journey.steps.${n}.year`)}</span>
                <h3>{t.rich(`journey.steps.${n}.title`, rich)}</h3>
                <p>{t(`journey.steps.${n}.desc`)}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Vision */}
        <section className={styles.vision} aria-labelledby="about-vision-title">
          <div className={shared.secHead}>
            <span className={`${shared.chip} ${shared.chipDark}`} data-r="">
              {t('vision.chip')}
            </span>
            <h2 className={`${shared.secTitle} ${styles.visionTitle}`} id="about-vision-title" data-r="" style={delay(0.08)}>
              {t.rich('vision.title', rich)}
            </h2>
            <p className={`${shared.secDesc} ${styles.visionDesc}`} data-r="" style={delay(0.16)}>
              {t.rich('vision.desc', rich)}
            </p>
          </div>
          <div className={styles.visionGrid}>
            {VISION_ICONS.map((Icon, i) => {
              const n = i + 1;
              return (
                <div key={n} className={styles.visionCard} data-r="" style={delay(0.05 + i * 0.07)}>
                  <span className={styles.visionIcon}>
                    <Icon strokeWidth={1.9} aria-hidden />
                  </span>
                  <span className={styles.visionEn}>{t(`vision.cards.${n}.en`)}</span>
                  <h3>{t(`vision.cards.${n}.title`)}</h3>
                  <p>{t(`vision.cards.${n}.desc`)}</p>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Team */}
      <section className={styles.wrap} aria-labelledby="about-team-title">
        <div className={shared.secHead}>
          <span className={`${shared.chip} ${shared.chipGray}`} data-r="">
            {t('team.chip')}
          </span>
          <h2 className={shared.secTitle} id="about-team-title" data-r="" style={delay(0.08)}>
            {t.rich('team.title', rich)}
          </h2>
          <p className={shared.secDesc} data-r="" style={delay(0.16)}>
            {t('team.desc')}
          </p>
        </div>
        {range(DIVISIONS).map((d) => (
          <div key={d} className={styles.division} data-r="">
            <h3 className={styles.divisionName}>{t(`team.divisions.${d}.name`)}</h3>
            <div className={styles.unitGrid}>
              {range(UNITS).map((u) => (
                <div key={u} className={styles.unit}>
                  <span className={styles.unitTag}>{t(`team.divisions.${d}.units.${u}.tag`)}</span>
                  <ul>
                    {range(UNIT_ITEMS).map((k) => (
                      <li key={k}>{t(`team.divisions.${d}.units.${u}.items.${k}`)}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        ))}
      </section>

      {/* Office */}
      <div className={`${shared.frame} ${shared.frameFlush}`}>
        <section className={styles.panel} aria-labelledby="about-office-title">
          <div className={shared.secHead}>
            <span className={`${shared.chip} ${shared.chipLight}`} data-r="">
              {t('office.chip')}
            </span>
            <h2 className={shared.secTitle} id="about-office-title" data-r="" style={delay(0.08)}>
              {t.rich('office.title', rich)}
            </h2>
            <p className={`${shared.secDesc} ${styles.officeDesc}`} data-r="" style={delay(0.16)}>
              {t.rich('office.desc', rich)}
            </p>
          </div>
          <div className={styles.office}>
            {OFFICE_PHOTOS.map((photo, i) => {
              const n = i + 1;
              return (
                <figure
                  key={n}
                  className={`${styles.photo}${photo.className ? ` ${photo.className}` : ''}`}
                  data-r=""
                  style={delay(0.05 + i * 0.07)}
                >
                  <Image
                    src={photo.src}
                    alt={t(`office.photos.${n}.alt`)}
                    fill
                    sizes="(max-width: 768px) 100vw, 40vw"
                    className={styles.photoImg}
                  />
                  <figcaption>
                    <b>{t(`office.photos.${n}.title`)}</b>
                    <span>{t(`office.photos.${n}.desc`)}</span>
                  </figcaption>
                </figure>
              );
            })}
          </div>
        </section>
      </div>

      {/* History */}
      <section className={`${styles.wrap} ${styles.history}`} aria-labelledby="about-history-title">
        <div className={shared.secHead}>
          <span className={`${shared.chip} ${shared.chipGray}`} data-r="">
            {t('history.chip')}
          </span>
          <h2 className={shared.secTitle} id="about-history-title" data-r="" style={delay(0.08)}>
            {t.rich('history.title', rich)}
          </h2>
        </div>
        <div className={styles.years}>
          {Object.entries(HISTORY)
            .sort(([a], [b]) => Number(b) - Number(a))
            .map(([year, count]) => (
              <div key={year} className={styles.year} data-r="">
                <div className={styles.yearLabel}>{year}</div>
                <ul className={styles.yearList}>
                  {range(count).map((k) => (
                    <li key={k}>
                      <time>{t(`history.years.${year}.${k}.month`)}</time>
                      <span>{t.rich(`history.years.${year}.${k}.text`, rich)}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
        </div>
      </section>

      <ScrollTopButton />
    </LandingMotion>
  );
}
