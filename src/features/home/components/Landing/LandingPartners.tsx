import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import shared from './landing.module.css';
import styles from './LandingPartners.module.css';
import { delay } from './landingUtils';

const PARTNERS = [
  { key: 'kict', width: 507, height: 126 },
  { key: 'kaia', width: 563, height: 128 },
  { key: 'kwater', width: 644, height: 120 },
  { key: 'scs', width: 387, height: 84, small: true },
  { key: 'kalis', width: 538, height: 150 },
  { key: 'koema', width: 629, height: 113 },
  { key: 'nvidia', width: 282, height: 109 },
] as const;

export async function LandingPartners() {
  const t = await getTranslations('landing.partners');

  return (
    <section className={styles.partners} aria-labelledby="landing-partners-title">
      <div className={shared.secHead}>
        <h2 className={shared.secTitle} id="landing-partners-title" data-r="">
          {t('title')}
        </h2>
        <p className={shared.secDesc} data-r="" style={delay(0.08)}>
          {t('desc')}
        </p>
      </div>
      <ul className={styles.list}>
        {PARTNERS.map((partner, i) => (
          <li key={partner.key} data-r="" style={delay(0.05 * (i + 1))}>
            <Image
              src={`/images/home/partner-${partner.key}.webp`}
              alt={t(`logos.${partner.key}`)}
              width={partner.width}
              height={partner.height}
              sizes="240px"
              className={'small' in partner ? styles.logoSmall : styles.logo}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
