import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Icon } from "@/src/components/Icon";
import styles from "./Footer.module.css";

const CONTACT_EMAIL = "digitalpresso@digitalpresso.ai";

export async function Footer() {
  const t = await getTranslations("common.footer");

  const serviceLinks = [
    { href: "/products/construction", label: t("service.renameDP") },
    { href: "/products/manufacturing", label: t("service.renameDX") },
    { href: "https://sigongtalk.com", label: t("service.sigongtalk"), external: true },
  ];

  // Figma: two columns — site pages, then legal pages.
  const shortcutColumns = [
    [
      { href: "/", label: t("shortcuts.home") },
      { href: "/about-us", label: t("shortcuts.aboutUs") },
      { href: "/news", label: t("shortcuts.news") },
      { href: "/blog", label: t("shortcuts.blog") },
    ],
    [
      { href: "/terms-of-service", label: t("shortcuts.termsOfService") },
      { href: "/privacy-policy", label: t("shortcuts.privacyPolicy") },
    ],
  ];

  const socialLinks = [
    { href: `mailto:${CONTACT_EMAIL}`, label: t("aria.mail"), icon: "mail" },
    { href: "https://www.youtube.com/@Digitalpresso", label: t("aria.youtube"), icon: "youtube" },
    { href: "https://www.linkedin.com/company/digitalpresso", label: t("aria.linkedin"), icon: "linkedin" },
  ] as const;

  return (
    <footer className={styles.footer}>
      <div className={styles.top}>
        <div className={styles.brand}>
          <Link href="/" className={styles.logoLink}>
            <Image
              src="/images/logos/dp_logo_eng_white.png"
              alt={t("logoAlt")}
              width={746}
              height={217}
              sizes="220px"
              className={styles.logo}
            />
          </Link>
          <p className={styles.copyright}>{t.rich("copyright", { br: () => <br /> })}</p>
        </div>

        <nav className={styles.nav} aria-label={t("aria.nav")}>
          <div className={styles.hq}>
            <h2 className={styles.heading}>{t("hq.title")}</h2>
            <dl className={styles.address}>
              <dt>{t("hq.addressLabel")}</dt>
              <dd>{t("hq.address")}</dd>
              <dt>{t("hq.mailLabel")}</dt>
              <dd>
                <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
              </dd>
            </dl>
          </div>

          <div className={styles.column}>
            <h2 className={styles.heading}>{t("service.title")}</h2>
            <ul className={styles.links}>
              {serviceLinks.map(({ href, label, external }) => (
                <li key={href}>
                  {external ? (
                    <a href={href} target="_blank" rel="noopener noreferrer" className={styles.link}>
                      {label}
                    </a>
                  ) : (
                    <Link href={href} className={styles.link}>
                      {label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div className={`${styles.column} ${styles.shortcuts}`}>
            <h2 className={styles.heading}>{t("shortcuts.title")}</h2>
            <div className={styles.shortcutColumns}>
              {shortcutColumns.map((links, i) => (
                <ul key={i} className={styles.links}>
                  {links.map(({ href, label }) => (
                    <li key={href}>
                      <Link href={href} className={styles.link}>
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        </nav>
      </div>

      <div className={styles.bottom}>
        <ul className={styles.social} aria-label={t("aria.social")}>
          {socialLinks.map(({ href, label, icon }) => (
            <li key={icon}>
              <a
                href={href}
                className={styles.socialButton}
                aria-label={label}
                {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              >
                <Icon name={icon} size={24} aria-hidden />
              </a>
            </li>
          ))}
        </ul>
        <Link href="/contact" className={styles.contact}>
          {t("contact")}
          <Icon name="arrow-right" size={24} className={styles.contactArrow} aria-hidden />
        </Link>
      </div>
    </footer>
  );
}
