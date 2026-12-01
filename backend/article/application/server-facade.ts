import { db } from '@/backend/shared/db';
import { DrArticleRepository } from '../infrastructure/repositories/DrArticleRepository';
import { GetArticlesUsecase } from './usecases/GetArticlesUsecase';
import { GetArticleByIdUsecase } from './usecases/GetArticleByIdUsecase';
import { GetAdjacentArticlesUsecase } from './usecases/GetAdjacentArticlesUsecase';
import { GetArticleStatsUsecase } from './usecases/GetArticleStatsUsecase';
import { CreateArticleUsecase } from './usecases/CreateArticleUsecase';
import { UpdateArticleUsecase } from './usecases/UpdateArticleUsecase';
import { DeleteArticleUsecase } from './usecases/DeleteArticleUsecase';
import { UploadDraftUsecase } from './usecases/UploadDraftUsecase';
import { PublishArticleUsecase } from './usecases/PublishArticleUsecase';
import { PinArticleUsecase } from './usecases/PinArticleUsecase';
import type { FindAllOptions } from '../domain/repositories/IArticleRepository';
import type { ArticleEntity } from '../domain/entities/ArticleEntity';
import type { CreateArticleDto } from './dtos/CreateArticleDto';
import type { UpdateArticleDto } from './dtos/UpdateArticleDto';
import type { UploadDraftInput } from './usecases/UploadDraftUsecase';

function makeRepo() {
  return new DrArticleRepository(db);
}

/**
 * 공개용: published 아티클만 조회한다. (사이트, sitemap, 공개 API)
 * kind 를 생략하면 뉴스만 조회한다 — 블로그 글이 /news 목록에 섞이지 않게.
 */
export async function getPublishedArticles(options?: FindAllOptions) {
  return new GetArticlesUsecase(makeRepo()).execute({
    ...options,
    kind: options?.kind ?? 'news',
    status: 'published',
  });
}

/** 공개용: published 블로그 글 조회 */
export async function getPublishedBlogPosts(options?: Omit<FindAllOptions, 'kind' | 'status'>) {
  return getPublishedArticles({ ...options, kind: 'blog' });
}

/**
 * 공개용: 블로그 글 하나를 슬러그(또는 슬러그가 없는 글은 id)로 조회한다.
 * 게시(published)된 블로그 글만 반환한다.
 */
export async function getPublishedBlogPost(slugOrId: string): Promise<ArticleEntity | null> {
  const repo = makeRepo();
  const bySlug = await repo.findBySlug(slugOrId);
  const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const entity = bySlug ?? (UUID_PATTERN.test(slugOrId) ? await repo.findById(slugOrId) : null);
  if (!entity || entity.kind !== 'blog' || entity.status !== 'published') return null;
  return entity;
}

/** 같은 카테고리의 다른 블로그 글(최신순). 상세 페이지 "관련 글" 용 */
export async function getRelatedBlogPosts(current: ArticleEntity, limit = 3) {
  const posts = await getPublishedBlogPosts({ category: current.category, limit: limit + 1 });
  return posts.filter((post) => post.id !== current.id).slice(0, limit);
}

/** 공개 블로그 페이지 카테고리별 카운트: published 블로그 글만 집계 */
export async function getBlogPostCounts(): Promise<Record<string, number>> {
  return makeRepo().countByCategories('published', 'blog');
}

/** admin용: 상태 무관 전체(임시저장+게시) 조회. status 옵션으로 좁힐 수 있다. */
export async function getAdminArticles(options?: FindAllOptions) {
  return new GetArticlesUsecase(makeRepo()).execute(options);
}

export async function getArticleById(id: string) {
  return new GetArticleByIdUsecase(makeRepo()).execute(id);
}

export async function getAdjacentArticles(currentId: string) {
  return new GetAdjacentArticlesUsecase(makeRepo()).execute(currentId);
}

export async function getArticleStats() {
  return new GetArticleStatsUsecase(makeRepo()).execute();
}

/** draft → published 게시 */
export async function publishArticle(id: string, now: Date) {
  return new PublishArticleUsecase(makeRepo()).publish(id, now);
}

/** published → draft (사이트에서 내림) */
export async function unpublishArticle(id: string) {
  return new PublishArticleUsecase(makeRepo()).unpublish(id);
}

/** 아티클 고정 (목록 최상단 노출) */
export async function pinArticle(id: string, now: Date) {
  return new PinArticleUsecase(makeRepo()).pin(id, now);
}

/** 아티클 고정 해제 */
export async function unpinArticle(id: string) {
  return new PinArticleUsecase(makeRepo()).unpin(id);
}

export async function createArticle(data: CreateArticleDto) {
  return new CreateArticleUsecase(makeRepo()).execute(data);
}

export async function updateArticle(id: string, data: UpdateArticleDto) {
  return new UpdateArticleUsecase(makeRepo()).execute(id, data);
}

export async function deleteArticle(id: string) {
  return new DeleteArticleUsecase(makeRepo()).execute(id);
}

export async function uploadArticleDraft(input: UploadDraftInput) {
  return new UploadDraftUsecase(makeRepo()).execute(input);
}

export async function getArticleCount(category?: string): Promise<number> {
  return makeRepo().count(category);
}

/** 공개 뉴스 페이지 카테고리별 카운트: published 만 집계 */
export async function getArticleCounts(): Promise<Record<string, number>> {
  return makeRepo().countByCategories('published');
}
