import {
  pgTable,
  uuid,
  text,
  integer,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

export const articles = pgTable('articles', {
  id: uuid('id').primaryKey().defaultRandom(),
  title: text('title').notNull(),
  title_en: text('title_en').notNull().default(''),
  title_ja: text('title_ja').notNull().default(''),
  title_zh: text('title_zh').notNull().default(''),
  content: text('content').notNull().default(''),
  content_en: text('content_en').notNull().default(''),
  content_ja: text('content_ja').notNull().default(''),
  content_zh: text('content_zh').notNull().default(''),
  cover_img_url: text('cover_img_url'),
  category: text('category').notNull().default('company'),
  // 'news' = 소식(/news), 'blog' = 블로그(/blog). 같은 어드민·번역·이미지 파이프라인을 공유한다.
  kind: text('kind').notNull().default('news'),
  // 블로그 글의 영문 URL 슬러그(/blog/{slug}). 뉴스는 null. 4개 언어가 같은 슬러그를 공유한다.
  slug: text('slug'),
  // 'draft' = 임시저장(공개 안 됨), 'published' = 실서버 게시
  status: text('status').notNull().default('draft'),
  published_at: timestamp('published_at', { withTimezone: true }),
  // 고정 시각. null 이면 고정 안 됨. 값이 있으면 목록 최상단에 노출되며,
  // 여러 고정글은 pinned_at 최신순으로 정렬된다.
  pinned_at: timestamp('pinned_at', { withTimezone: true }),
  created_at: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  uniqueIndex('articles_slug_unique').on(table.slug),
]);

export const articleImages = pgTable('article_images', {
  id: uuid('id').primaryKey().defaultRandom(),
  article_id: uuid('article_id').references(() => articles.id, { onDelete: 'cascade' }),
  image_url: text('image_url').notNull(),
  alt: text('alt'),
  width: integer('width'),
  height: integer('height'),
  caption: text('caption'),
  sort_order: integer('sort_order').notNull().default(0),
  created_at: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const articlesRelations = relations(articles, ({ many }) => ({
  images: many(articleImages),
}));

export const articleImagesRelations = relations(articleImages, ({ one }) => ({
  article: one(articles, {
    fields: [articleImages.article_id],
    references: [articles.id],
  }),
}));
