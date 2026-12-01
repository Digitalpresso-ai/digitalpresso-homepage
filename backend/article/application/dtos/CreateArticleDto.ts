import { z } from 'zod';
import {
  ALL_CATEGORIES,
  ARTICLE_KINDS,
  CATEGORIES_BY_KIND,
  SLUG_PATTERN,
} from '@/backend/article/domain/articleKinds';

export const CreateArticleSchema = z.object({
  title: z.string().min(1),
  title_en: z.string().default(''),
  title_ja: z.string().default(''),
  title_zh: z.string().default(''),
  content: z.string().default(''),
  content_en: z.string().default(''),
  content_ja: z.string().default(''),
  content_zh: z.string().default(''),
  cover_img_url: z.string().nullable().default(null),
  category: z.enum(ALL_CATEGORIES).default('company'),
  kind: z.enum(ARTICLE_KINDS).default('news'),
  slug: z
    .string()
    .regex(SLUG_PATTERN, 'URL 슬러그는 영문 소문자, 숫자, 하이픈(-)만 사용할 수 있습니다.')
    .nullable()
    .default(null),
}).refine((data) => CATEGORIES_BY_KIND[data.kind].includes(data.category), {
  message: '선택한 종류에 맞지 않는 카테고리입니다.',
  path: ['category'],
});

export type CreateArticleDto = z.infer<typeof CreateArticleSchema>;
