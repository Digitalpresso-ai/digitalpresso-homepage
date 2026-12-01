import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import {
  publishArticle,
  unpublishArticle,
  getArticleById,
} from '@/backend/article/application/server-facade';
import { hasUnresolvedImages } from '@/backend/article/application/sanitizeArticleImages';
import type { ApiResponse } from '@/backend/shared/types/ApiResponse';

interface Params {
  params: Promise<{ id: string }>;
}

/**
 * POST /api/articles/[id]/publish        → draft 를 게시(published)
 * POST /api/articles/[id]/publish?unpublish=1 → 게시된 글을 임시저장으로 내림
 */
export async function POST(req: NextRequest, { params }: Params) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json<ApiResponse<never>>({ success: false, error: '인증이 필요합니다.' }, { status: 401 });
  }

  const { id } = await params;
  const unpublish = req.nextUrl.searchParams.get('unpublish') === '1';

  try {
    const existing = await getArticleById(id);
    if (!existing) {
      return NextResponse.json<ApiResponse<never>>({ success: false, error: '아티클을 찾을 수 없습니다.' }, { status: 404 });
    }

    // 게시 전 최소 검증: 제목/본문/대표 이미지가 있어야 게시 가능
    if (!unpublish) {
      if (!existing.title?.trim()) {
        return NextResponse.json<ApiResponse<never>>({ success: false, error: '제목이 없어 게시할 수 없습니다.' }, { status: 400 });
      }
      if (!existing.content?.trim() || existing.content === '<p></p>') {
        return NextResponse.json<ApiResponse<never>>({ success: false, error: '본문이 없어 게시할 수 없습니다.' }, { status: 400 });
      }
      if (!existing.cover_img_url?.trim()) {
        return NextResponse.json<ApiResponse<never>>({ success: false, error: '대표 이미지가 없어 게시할 수 없습니다.' }, { status: 400 });
      }
      // 블로그 글은 검색 노출용 영문 URL(/blog/{slug})이 있어야 게시 가능
      if (existing.kind === 'blog' && !existing.slug?.trim()) {
        return NextResponse.json<ApiResponse<never>>({ success: false, error: 'URL 슬러그가 없어 게시할 수 없습니다.' }, { status: 400 });
      }
      // 본문에 접속 불가능한(깨질) 이미지가 남아있으면 게시 차단.
      // MCP로 올라온 상대경로 이미지가 실서버에 그대로 노출되는 것을 원천 차단한다.
      if (
        hasUnresolvedImages(existing.content ?? '') ||
        hasUnresolvedImages(existing.content_en ?? '') ||
        hasUnresolvedImages(existing.content_ja ?? '') ||
        hasUnresolvedImages(existing.content_zh ?? '')
      ) {
        return NextResponse.json<ApiResponse<never>>(
          { success: false, error: '본문에 업로드되지 않은 이미지가 있어 게시할 수 없습니다. 에디터에서 해당 이미지를 직접 업로드해주세요.' },
          { status: 400 },
        );
      }
    }

    const article = unpublish
      ? await unpublishArticle(id)
      : await publishArticle(id, new Date());

    if (!article) {
      return NextResponse.json<ApiResponse<never>>({ success: false, error: '아티클을 찾을 수 없습니다.' }, { status: 404 });
    }

    revalidatePath('/[locale]/news', 'page');
    revalidatePath('/[locale]/blog', 'layout');
    return NextResponse.json<ApiResponse<typeof article>>({ success: true, data: article });
  } catch (e) {
    const error = e instanceof Error ? e.message : '서버 오류';
    return NextResponse.json<ApiResponse<never>>({ success: false, error }, { status: 500 });
  }
}
