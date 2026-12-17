import Image from 'next/image';
import type { ReactNode } from 'react';
import shared from './landing.module.css';
import styles from './LandingHero.module.css';
import { delay } from './landingUtils';

interface PageHeroProps {
  variant: 'about' | 'news' | 'blog';
  image: string;
  chip: string;
  /** One entry per title line; each line slides up in turn. */
  lines: ReactNode[];
  desc: ReactNode;
  titleId: string;
}

/** Sub-page hero (회사 소개 / 소식 / 블로그): same frame and motion as the main hero. */
export function PageHero({ variant, image, chip, lines, desc, titleId }: PageHeroProps) {
  return (
    <section className={`${styles.hero} ${styles[variant]}`} aria-labelledby={titleId}>
      <div className={styles.bg}>
        <Image src={image} alt="" fill preload sizes="100vw" quality={80} className={styles.bgImg} />
      </div>
      <div className={styles.inner}>
        <span className={`${shared.chip} ${shared.chipDark} ${shared.fadeUp} ${styles.subChip}`} style={delay(0.1)}>
          {chip}
        </span>
        <h1 className={styles.title} id={titleId}>
          {lines.map((line, i) => (
            <span key={i} className={styles.line}>
              <span style={delay(0.2 + i * 0.12)}>{line}</span>
            </span>
          ))}
        </h1>
        <p className={`${styles.desc} ${shared.fadeUp}`} style={delay(0.6)}>
          {desc}
        </p>
      </div>
    </section>
  );
}
