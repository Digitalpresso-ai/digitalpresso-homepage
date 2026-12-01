/**
 * 아티클 종류(kind)와 종류별 카테고리.
 * 뉴스(/news)와 블로그(/blog)는 같은 articles 테이블을 공유하고 kind 로 구분한다.
 * 카테고리 값은 두 종류 사이에서 겹치지 않게 유지한다.
 */
export const ARTICLE_KINDS = ['news', 'blog'] as const;
export type ArticleKind = (typeof ARTICLE_KINDS)[number];

export const NEWS_CATEGORIES = ['company', 'construction', 'technology'] as const;
// 블로그는 우선 '서비스 소개'만 운영한다. 카테고리를 늘릴 때 여기에 추가하고 messages 의 blogPage.tabs 에 라벨을 넣는다.
export const BLOG_CATEGORIES = ['service'] as const;

export type NewsCategoryValue = (typeof NEWS_CATEGORIES)[number];
export type BlogCategoryValue = (typeof BLOG_CATEGORIES)[number];
export type ArticleCategoryValue = NewsCategoryValue | BlogCategoryValue;

export const ALL_CATEGORIES = [...NEWS_CATEGORIES, ...BLOG_CATEGORIES] as const;

export const CATEGORIES_BY_KIND: Record<ArticleKind, readonly ArticleCategoryValue[]> = {
  news: NEWS_CATEGORIES,
  blog: BLOG_CATEGORIES,
};

/** 블로그 슬러그: 영문 소문자·숫자·하이픈 (예: rename-dp-introduction) */
export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function isArticleKind(value: unknown): value is ArticleKind {
  return typeof value === 'string' && (ARTICLE_KINDS as readonly string[]).includes(value);
}

/** 아티클의 공개 경로(locale 접두사 제외). 블로그는 슬러그가 없으면 id 로 대체한다. */
export function articlePublicPath(article: { id: string; kind: string; slug: string | null }): string {
  if (article.kind === 'blog') return `/blog/${article.slug || article.id}`;
  return `/news/article/${article.id}`;
}
