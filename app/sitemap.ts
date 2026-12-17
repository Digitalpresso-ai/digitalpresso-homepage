import type { MetadataRoute } from 'next';
import { localizedPath, type AppLocale } from '@/lib/seo';
import { getSiteUrl } from '@/lib/site-url';
import {
  getPublishedArticles,
  getPublishedBlogPosts,
} from '@/backend/article/application/server-facade';
import { articlePublicPath } from '@/backend/article/domain/articleKinds';

const BASE_URL = getSiteUrl();
const LOCALES: AppLocale[] = ['ko', 'en', 'ja', 'zh'];

const STATIC_PATHS = [
  '/',
  '/products/construction',
  '/products/manufacturing',
  '/about-us',
  '/references',
  '/news',
  '/blog',
  '/contact',
  '/privacy-policy',
  '/terms-of-service',
] as const;

function toAbsoluteUrl(path: string): string {
  return `${BASE_URL}${path}`;
}

function parseCreatedAt(value: Date | string): Date {
  if (value instanceof Date) return value;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? new Date() : date;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = [];

  for (const locale of LOCALES) {
    for (const path of STATIC_PATHS) {
      entries.push({
        url: toAbsoluteUrl(localizedPath(locale, path)),
        lastModified: now,
        changeFrequency: path === '/' ? 'weekly' : 'monthly',
        priority: path === '/' ? 1 : 0.8,
      });
    }
  }

  const articles = await getPublishedArticles();

  for (const article of articles) {
    const articlePath = `/news/article/${article.id}`;
    const lastModified = parseCreatedAt(article.created_at);

    for (const locale of LOCALES) {
      entries.push({
        url: toAbsoluteUrl(localizedPath(locale, articlePath)),
        lastModified,
        changeFrequency: 'monthly',
        priority: 0.7,
      });
    }
  }

  const blogPosts = await getPublishedBlogPosts();

  for (const post of blogPosts) {
    const postPath = articlePublicPath(post);
    const lastModified = parseCreatedAt(post.created_at);

    for (const locale of LOCALES) {
      entries.push({
        url: toAbsoluteUrl(localizedPath(locale, postPath)),
        lastModified,
        changeFrequency: 'monthly',
        priority: 0.7,
      });
    }
  }

  return entries;
}
