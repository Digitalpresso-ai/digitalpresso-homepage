import type { Metadata } from "next";

export type AppLocale = "ko" | "en" | "ja" | "zh";

const DEFAULT_LOCALE: AppLocale = "ko";
const SUPPORTED_LOCALES: AppLocale[] = ["ko", "en", "ja", "zh"];

const OG_LOCALE: Record<AppLocale, string> = {
  ko: "ko_KR",
  en: "en_US",
  ja: "ja_JP",
  zh: "zh_CN",
};

function normalizePath(path: string): string {
  if (!path.startsWith("/")) {
    return `/${path}`;
  }

  if (path.length > 1 && path.endsWith("/")) {
    return path.slice(0, -1);
  }

  return path;
}

export function isAppLocale(locale: string): locale is AppLocale {
  return SUPPORTED_LOCALES.includes(locale as AppLocale);
}

export function localizedPath(locale: AppLocale, path: string): string {
  const normalizedPath = normalizePath(path);

  if (locale === DEFAULT_LOCALE) {
    return normalizedPath;
  }

  if (normalizedPath === "/") {
    return `/${locale}`;
  }

  return `/${locale}${normalizedPath}`;
}

export function buildLanguageAlternates(path: string): Record<string, string> {
  const normalizedPath = normalizePath(path);

  return {
    ko: localizedPath("ko", normalizedPath),
    en: localizedPath("en", normalizedPath),
    ja: localizedPath("ja", normalizedPath),
    zh: localizedPath("zh", normalizedPath),
    "x-default": localizedPath(DEFAULT_LOCALE, normalizedPath),
  };
}

interface PageMetadataInput {
  locale: AppLocale;
  path: string;
  title: string;
  description: string;
  image?: string;
  noIndex?: boolean;
}

export function buildPageMetadata({
  locale,
  path,
  title,
  description,
  image = "/images/header-background.png",
  noIndex = false,
}: PageMetadataInput): Metadata {
  const url = localizedPath(locale, path);
  const images = [{ url: image, alt: title }];
  // 루트 layout 의 title.template("%s | digitalPresso")이 브랜드를 붙인다.
  // 이미 브랜드명이 들어간 제목(예: "뉴스 | digitalPresso")은 그대로 써서 중복을 막는다.
  const hasBrand = /digitalpresso|디지털프레소/i.test(title);

  return {
    title: hasBrand ? { absolute: title } : title,
    description,
    alternates: {
      canonical: url,
      languages: buildLanguageAlternates(path),
    },
    openGraph: {
      type: "website",
      locale: OG_LOCALE[locale],
      url,
      siteName: "digitalPresso",
      title,
      description,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
    robots: noIndex ? { index: false, follow: false } : undefined,
  };
}
