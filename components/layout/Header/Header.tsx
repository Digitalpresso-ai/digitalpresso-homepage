// components/layout/Header/Header.tsx
// Global header — same structure and behaviour as the reference HTML
// (Figma "Header" 1076:7865): product dropdown, language selector,
// hide-on-scroll-down, and a full-screen drawer at ≤1024px.
'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import { Link, usePathname, useRouter } from '@/i18n/navigation';
import { trackEvent } from '@/lib/analytics/gtag';
import { routing, type Locale } from '@/i18n/routing';
import { Flag } from './Flag';
import styles from './Header.module.css';

const CTA_HREF = '/contact';
const DRAWER_ID = 'site-drawer';
const DESKTOP_MIN_WIDTH = 1025;
const HIDE_AFTER_PX = 240;

/** Each language is listed in its own script, as in the reference HTML. */
const NATIVE_LANGUAGE_NAMES: Record<Locale, string> = {
  ko: '한국어',
  en: 'English',
  ja: '日本語',
  zh: '中文',
};

function ChevronIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false">
      <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function Header() {
  const t = useTranslations('common.header');
  const locale = useLocale() as Locale;
  const router = useRouter();
  const pathname = usePathname();

  const [menuOpen, setMenuOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [productOpen, setProductOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  /** After a scroll, hover alone must not reopen the menu until the pointer re-enters. */
  const [hoverSuppressed, setHoverSuppressed] = useState(false);

  const langRef = useRef<HTMLDivElement>(null);
  const productRef = useRef<HTMLDivElement>(null);
  const menuOpenRef = useRef(false);

  const productLinks = [
    { href: '/products/construction', label: t('nav.productSub.renameDP'), desc: t('nav.productSub.renameDPDesc') },
    { href: '/products/manufacturing', label: t('nav.productSub.renameDX'), desc: t('nav.productSub.renameDXDesc') },
  ];
  const navLinks = [
    { href: '/about-us', label: t('nav.aboutUs') },
    { href: '/news', label: t('nav.news') },
    { href: '/blog', label: t('nav.blog') },
  ];
  const productActive = productLinks.some(({ href }) => isActive(pathname, href));

  const closeMenu = () => {
    menuOpenRef.current = false;
    setMenuOpen(false);
  };

  const toggleMenu = () => {
    const next = !menuOpenRef.current;
    menuOpenRef.current = next;
    setMenuOpen(next);
    if (next) setHidden(false);
  };

  const changeLocale = (next: Locale) => {
    setLangOpen(false);
    closeMenu();
    if (next !== locale) router.replace(pathname, { locale: next });
  };

  // Shadow once scrolled; hide while scrolling down past 240px, show on scroll up.
  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;
    const update = () => {
      const y = window.scrollY;
      setScrolled(y > 8);
      // Scrolling closes the dropdowns; drop focus too, or :focus-within
      // would keep the product menu open.
      if (y !== lastY) {
        setProductOpen(false);
        setHoverSuppressed(true);
        setLangOpen(false);
        const active = document.activeElement;
        if (
          active instanceof HTMLElement &&
          (productRef.current?.contains(active) || langRef.current?.contains(active))
        ) {
          active.blur();
        }
      }
      if (!menuOpenRef.current) setHidden(y > lastY && y > HIDE_AFTER_PX);
      lastY = y;
      ticking = false;
    };
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Outside click closes the dropdowns; Escape closes everything.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (!langRef.current?.contains(target)) setLangOpen(false);
      if (!productRef.current?.contains(target)) setProductOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setLangOpen(false);
      setProductOpen(false);
      menuOpenRef.current = false;
      setMenuOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth >= DESKTOP_MIN_WIDTH) {
        menuOpenRef.current = false;
        setMenuOpen(false);
      }
    };
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => {
      document.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  // Lock page scroll behind the open drawer. Lock <html>, not <body>: globals.css
  // gives <html> `overflow-x: clip`, so `overflow: hidden` on <body> would turn
  // the body into its own scroll box and the sticky header would scroll away
  // (taking the close button with it).
  useEffect(() => {
    if (!menuOpen) return;
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = 'hidden';
    return () => {
      root.style.overflow = prev;
    };
  }, [menuOpen]);

  const headerClass = [
    styles.header,
    hidden ? styles.hidden : '',
    scrolled ? styles.scrolled : '',
    menuOpen ? styles.menuOpen : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <>
      <header className={headerClass}>
        <div className={styles.inner}>
          <Link href="/" className={styles.logo} aria-label={t('logoAlt')} onClick={closeMenu}>
            <Image
              src="/images/logos/dp_logo_eng_navy.webp"
              alt="DIGITAL PRESSO"
              width={600}
              height={175}
              sizes="160px"
              preload
            />
          </Link>

          <nav className={styles.nav} aria-label={t('aria.mainNav')}>
            <div
              ref={productRef}
              className={[
                styles.navItem,
                productOpen ? styles.open : '',
                hoverSuppressed ? styles.noHover : '',
              ]
                .filter(Boolean)
                .join(' ')}
              onPointerEnter={() => setHoverSuppressed(false)}
              onPointerLeave={() => setHoverSuppressed(false)}
            >
              <button
                type="button"
                className={`${styles.navLink}${productActive ? ` ${styles.current}` : ''}`}
                aria-haspopup="true"
                aria-expanded={productOpen}
                onClick={() => {
                  setHoverSuppressed(false);
                  setProductOpen((v) => !v);
                }}
              >
                {t('nav.product')}
                <ChevronIcon className={styles.chevron} />
              </button>
              <div className={styles.dropdown} role="menu">
                {productLinks.map(({ href, label, desc }) => {
                  const active = isActive(pathname, href);
                  return (
                    <Link
                      key={href}
                      href={href}
                      role="menuitem"
                      className={active ? styles.current : undefined}
                      aria-current={active ? 'page' : undefined}
                      onClick={() => setProductOpen(false)}
                    >
                      <b>{label}</b>
                      <span>{desc}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
            {navLinks.map(({ href, label }) => {
              const active = isActive(pathname, href);
              return (
                <Link
                  key={href}
                  href={href}
                  className={`${styles.navLink}${active ? ` ${styles.current}` : ''}`}
                  aria-current={active ? 'page' : undefined}
                >
                  {label}
                </Link>
              );
            })}
          </nav>

          <div className={styles.actions}>
            <Link
              href={CTA_HREF}
              className={styles.cta}
              onClick={() => trackEvent('cta_click', { location: 'header_desktop' })}
            >
              {t('cta')}
            </Link>
            <div ref={langRef} className={`${styles.lang}${langOpen ? ` ${styles.open}` : ''}`}>
              <button
                type="button"
                className={styles.langButton}
                data-label={t('language.label')}
                aria-haspopup="listbox"
                aria-expanded={langOpen}
                aria-label={t('language.aria.button')}
                onClick={() => setLangOpen((v) => !v)}
              >
                <Flag locale={locale} className={styles.flag} />
                <span>{t(`language.short.${locale}`)}</span>
                <ChevronIcon className={styles.chevron} />
              </button>
              <div className={styles.langMenu} role="listbox" aria-label={t('language.aria.list')}>
                {routing.locales.map((item) => (
                  <button
                    key={item}
                    type="button"
                    role="option"
                    aria-selected={item === locale}
                    lang={item}
                    onClick={() => changeLocale(item)}
                  >
                    <Flag locale={item} className={styles.flag} />
                    {NATIVE_LANGUAGE_NAMES[item]}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            type="button"
            className={styles.burger}
            aria-label={menuOpen ? t('aria.menuClose') : t('aria.menuOpen')}
            aria-expanded={menuOpen}
            aria-controls={DRAWER_ID}
            onClick={toggleMenu}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </header>

      {/* Sibling of <header>: its backdrop-filter would otherwise become the
          containing block of this fixed drawer. */}
      <nav
        id={DRAWER_ID}
        className={`${styles.drawer}${menuOpen ? ` ${styles.drawerOpen}` : ''}`}
        aria-label={t('aria.mobileNav')}
        aria-hidden={!menuOpen}
        inert={!menuOpen}
      >
        <details className={styles.drawerGroup} open={productActive || undefined}>
          <summary>
            {t('nav.product')}
            <ChevronIcon className={styles.chevron} />
          </summary>
          {productLinks.map(({ href, label }) => (
            <Link key={href} href={href} onClick={closeMenu}>
              {label}
            </Link>
          ))}
        </details>
        {navLinks.map(({ href, label }) => (
          <Link key={href} href={href} onClick={closeMenu}>
            {label}
          </Link>
        ))}
        <div className={styles.drawerLang} role="listbox" aria-label={t('language.aria.list')}>
          {routing.locales.map((item) => (
            <button
              key={item}
              type="button"
              role="option"
              aria-selected={item === locale}
              onClick={() => changeLocale(item)}
            >
              {t(`language.short.${item}`)}
            </button>
          ))}
        </div>
        <Link
          href={CTA_HREF}
          className={styles.drawerCta}
          onClick={() => {
            closeMenu();
            trackEvent('cta_click', { location: 'header_mobile' });
          }}
        >
          {t('cta')}
        </Link>
      </nav>
    </>
  );
}
