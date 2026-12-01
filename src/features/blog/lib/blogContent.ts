import type { ArticleEntity } from '@/backend/article/domain/entities/ArticleEntity';
import { articlePublicPath } from '@/backend/article/domain/articleKinds';

export interface BlogPostSummary {
  id: string;
  /** locale 접두사를 뺀 공개 경로 (/blog/{slug}) */
  href: string;
  title: string;
  description: string;
  category: string;
  coverImageUrl: string | null;
  /** 표시용 날짜 (locale 형식) */
  publishedAt: string;
  /** ISO 8601 (time 태그·JSON-LD 용) */
  publishedAtIso: string;
}

export interface TocItem {
  id: string;
  text: string;
  /** 1 = 대제목(h1·h2), 2 = 소제목(h3) */
  depth: 1 | 2;
}

const DATE_LOCALE_TAGS: Record<string, string> = {
  ko: 'ko-KR',
  en: 'en-US',
  ja: 'ja-JP',
  zh: 'zh-CN',
};

type LocalizedField = 'title' | 'content';

function localized(entity: ArticleEntity, field: LocalizedField, locale: string): string {
  if (locale === 'en' || locale === 'ja' || locale === 'zh') {
    const value = entity[`${field}_${locale}`];
    if (value) return value;
  }
  return entity[field];
}

const HTML_ENTITIES: Record<string, string> = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&nbsp;': ' ',
};

function htmlToText(html: string): string {
  return html
    .replace(/<[^>]*>/g, ' ')
    .replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (entity) => HTML_ENTITIES[entity] ?? entity)
    .replace(/\s+/g, ' ')
    .trim();
}

function excerpt(html: string, maxLength = 140): string {
  const text = htmlToText(html);
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength).trimEnd()}…`;
}

export function formatBlogDate(date: Date | string, locale: string): string {
  const d = date instanceof Date ? date : new Date(date);
  return new Intl.DateTimeFormat(DATE_LOCALE_TAGS[locale] ?? 'ko-KR', {
    dateStyle: 'medium',
  }).format(d);
}

export function getLocalizedBlogTitle(entity: ArticleEntity, locale: string): string {
  return localized(entity, 'title', locale).replace(/\n/g, ' ').trim();
}

export function getLocalizedBlogContent(entity: ArticleEntity, locale: string): string {
  return localized(entity, 'content', locale);
}

export function toBlogPostSummary(entity: ArticleEntity, locale: string): BlogPostSummary {
  const createdAt = new Date(entity.created_at);
  return {
    id: entity.id,
    href: articlePublicPath(entity),
    title: getLocalizedBlogTitle(entity, locale),
    description: excerpt(getLocalizedBlogContent(entity, locale)),
    category: entity.category,
    coverImageUrl: entity.cover_img_url,
    publishedAt: formatBlogDate(createdAt, locale),
    publishedAtIso: createdAt.toISOString(),
  };
}

/**
 * 본문의 h1~h3 에 앵커 id 를 붙이고 목차를 만든다.
 * id 는 순번 기반(section-1, section-2…)이라 4개 언어 모두 같은 규칙을 쓴다.
 */
export function buildTableOfContents(html: string): { html: string; toc: TocItem[] } {
  const toc: TocItem[] = [];
  const withIds = html.replace(
    /<h([1-3])([^>]*)>([\s\S]*?)<\/h\1>/gi,
    (_match, level: string, attrs: string, inner: string) => {
      const text = htmlToText(inner);
      if (!text) return `<h${level}${attrs}>${inner}</h${level}>`;
      const id = `section-${toc.length + 1}`;
      toc.push({ id, text, depth: level === '3' ? 2 : 1 });
      const cleanedAttrs = attrs.replace(/\s*id="[^"]*"/gi, '');
      return `<h${level} id="${id}"${cleanedAttrs}>${inner}</h${level}>`;
    },
  );
  return { html: withIds, toc };
}

/** 인라인 style/width/height 를 제거해 이미지 크기를 CSS 에 맡긴다 (뉴스 상세와 동일한 규칙). */
export function stripInlineImageSizing(html: string): string {
  return html.replace(/<img([^>]*)>/gi, (_match, attrs: string) => {
    const cleaned = attrs
      .replace(/\s*style="[^"]*"/gi, '')
      .replace(/\s*width="[^"]*"/gi, '')
      .replace(/\s*height="[^"]*"/gi, '');
    return `<img${cleaned}>`;
  });
}

/**
 * 읽는 데 걸리는 시간(분). 한·중·일은 글자 수(분당 약 500자),
 * 영어는 단어 수(분당 약 220단어) 기준으로 계산한다.
 */
export function estimateReadingMinutes(html: string, locale: string): number {
  const text = htmlToText(html);
  const units =
    locale === 'en'
      ? text.split(' ').filter(Boolean).length / 220
      : text.replace(/\s/g, '').length / 500;
  return Math.max(1, Math.round(units));
}
