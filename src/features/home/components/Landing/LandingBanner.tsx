'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import Image from 'next/image';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import shared from './landing.module.css';
import styles from './LandingBanner.module.css';
import { richTags } from './landingUtils';

const AUTOPLAY_MS = 6000;
const SWIPE_MIN_PX = 45;

interface BannerSlide {
  key: 'didimdol' | 'kwater' | 'smart';
  bg: string;
  /** Darken the photo for legibility (the didimdol art is already toned). */
  dim: boolean;
  logo: { src: string; width: number; height: number; wide?: boolean };
  /** "자세히" target. Leave out to hide the button until its page exists. */
  href?: string;
}

const BRAND_LOGO = { src: '/images/home/logo-dp-white.webp', width: 779, height: 229 };

const SLIDES: BannerSlide[] = [
  {
    key: 'didimdol',
    bg: '/images/home/banner-didimdol.webp',
    dim: false,
    logo: { src: '/images/home/logo-tipa-white.webp', width: 900, height: 255 },
    href: '/news/article/ac9735f0-5ff5-4b91-b767-748febca5e57',
  },
  {
    key: 'kwater',
    bg: '/images/home/banner-kwater.webp',
    dim: true,
    logo: { src: '/images/home/logo-kwater-white.webp', width: 644, height: 120, wide: true },
    // "자세히" 숨김: 연결할 화면이 준비되면 href를 넣어 다시 노출한다.
    // href: '/news/article/<id>',
  },
  {
    key: 'smart',
    bg: '/images/home/banner-smart.webp',
    dim: true,
    logo: { src: '/images/home/logo-mss-white.webp', width: 684, height: 141, wide: true },
    href: '/products/manufacturing',
  },
];

export function LandingBanner() {
  const t = useTranslations('landing.banner');
  const sectionRef = useRef<HTMLElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const [index, setIndex] = useState(0);
  /** Bumped on every (re)start so the timer and the progress bar restart together. */
  const [cycle, setCycle] = useState(0);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);

  const count = SLIDES.length;
  const go = (next: number) => {
    setIndex(((next % count) + count) % count);
    setCycle((c) => c + 1);
  };

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting);
        // Coming back into view restarts the current slide's timer and bar.
        if (entry.isIntersecting) setCycle((c) => c + 1);
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const playing = visible && !paused;

  useEffect(() => {
    if (!playing) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = setTimeout(() => {
      setIndex((i) => (i + 1) % count);
      setCycle((c) => c + 1);
    }, AUTOPLAY_MS);
    return () => clearTimeout(timer);
  }, [playing, cycle, count]);

  const pause = () => setPaused(true);
  const resume = () => {
    setPaused(false);
    setCycle((c) => c + 1);
  };

  return (
    <section
      ref={sectionRef}
      className={`${styles.banner}${playing ? '' : ` ${styles.paused}`}`}
      aria-roledescription="carousel"
      aria-label={t('label')}
      data-r=""
      style={{ '--dur': `${AUTOPLAY_MS}ms` } as CSSProperties}
      onMouseEnter={pause}
      onMouseLeave={resume}
      onFocus={pause}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) resume();
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') go(index - 1);
        if (e.key === 'ArrowRight') go(index + 1);
      }}
      onTouchStart={(e) => {
        touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }}
      onTouchEnd={(e) => {
        const start = touchStart.current;
        if (!start) return;
        const dx = e.changedTouches[0].clientX - start.x;
        const dy = e.changedTouches[0].clientY - start.y;
        if (Math.abs(dx) > SWIPE_MIN_PX && Math.abs(dx) > Math.abs(dy)) go(index + (dx < 0 ? 1 : -1));
      }}
    >
      <div className={styles.slides}>
        {SLIDES.map((slide, i) => {
          const active = i === index;
          return (
            <div
              key={slide.key}
              className={`${styles.slide}${active ? ` ${styles.active}` : ''}`}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} / ${count}`}
              aria-hidden={!active}
              inert={!active}
            >
              <div className={`${styles.bg}${slide.dim ? ` ${styles.dim}` : ''}`}>
                <Image src={slide.bg} alt="" fill sizes="100vw" className={styles.bgImg} />
              </div>
              <div className={styles.inner}>
                <div className={styles.logos}>
                  <Image
                    src={slide.logo.src}
                    alt={t(`${slide.key}.logoAlt`)}
                    width={slide.logo.width}
                    height={slide.logo.height}
                    sizes="360px"
                    className={slide.logo.wide ? styles.logoWide : styles.logoPartner}
                  />
                  <span className={styles.divider} aria-hidden="true" />
                  <Image
                    src={BRAND_LOGO.src}
                    alt="DIGITAL PRESSO"
                    width={BRAND_LOGO.width}
                    height={BRAND_LOGO.height}
                    sizes="200px"
                    className={styles.logoBrand}
                  />
                </div>
                <h2 className={styles.title}>
                  {t.rich(`${slide.key}.title`, richTags({ cyan: styles.cyan, yellow: styles.yellow }))}
                </h2>
                <p className={styles.desc}>{t.rich(`${slide.key}.desc`, richTags())}</p>
                {slide.href && (
                  <Link className={`${shared.btn} ${shared.btnGhost}`} href={slide.href}>
                    {t('more')}
                    <ArrowRight className={`${shared.ico} ${shared.arrow}`} strokeWidth={2.2} aria-hidden />
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <button
        type="button"
        className={`${styles.arrowBtn} ${styles.prev}`}
        aria-label={t('prev')}
        onClick={() => go(index - 1)}
      >
        <ArrowLeft className={styles.arrowIco} strokeWidth={2} aria-hidden />
      </button>
      <button
        type="button"
        className={`${styles.arrowBtn} ${styles.next}`}
        aria-label={t('next')}
        onClick={() => go(index + 1)}
      >
        <ArrowRight className={styles.arrowIco} strokeWidth={2} aria-hidden />
      </button>

      <div className={styles.dots} role="tablist" aria-label={t('dots')}>
        {SLIDES.map((slide, i) => (
          <button
            key={slide.key}
            type="button"
            role="tab"
            aria-selected={i === index}
            aria-label={t('dot', { n: i + 1 })}
            onClick={() => go(i)}
          >
            {/* keyed on cycle so the progress animation restarts with the timer */}
            <i key={i === index ? cycle : undefined} />
          </button>
        ))}
      </div>
    </section>
  );
}
