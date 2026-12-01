import { Fragment } from 'react';
import Link from 'next/link';
import { getAdminArticles } from '@/backend/article/application/server-facade';
import PublishButton from '@/src/features/admin/components/PublishButton/PublishButton';
import PinButton from '@/src/features/admin/components/PinButton/PinButton';
import {
  ARTICLE_KINDS,
  CATEGORIES_BY_KIND,
  articlePublicPath,
  isArticleKind,
  type ArticleKind,
} from '@/backend/article/domain/articleKinds';
import styles from './page.module.css';

const CATEGORY_LABELS: Record<string, string> = {
  company: '회사소식',
  construction: '건설소식',
  technology: '기술소식',
  service: '서비스 소개',
};

const KIND_LABELS: Record<ArticleKind, string> = {
  news: '뉴스',
  blog: '블로그',
};

interface Props {
  searchParams: Promise<{ kind?: string; category?: string }>;
}

export default async function ArticlesPage({ searchParams }: Props) {
  const { kind: kindParam, category } = await searchParams;
  const activeKind: ArticleKind = isArticleKind(kindParam) ? kindParam : 'news';
  const kindCategories = CATEGORIES_BY_KIND[activeKind];
  const activeFilter =
    category && kindCategories.includes(category as (typeof kindCategories)[number])
      ? category
      : kindCategories[0];
  const articles = await getAdminArticles({ kind: activeKind, category: activeFilter });
  const newHref = activeKind === 'blog' ? '/admin/articles/new?kind=blog' : '/admin/articles/new';
  const newLabel = activeKind === 'blog' ? '+ 새 블로그 글' : '+ 새 아티클';

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>아티클 관리</h1>
        <Link href={newHref} className={styles.newBtn}>{newLabel}</Link>
      </header>

      <div className={styles.kindTabs}>
        {ARTICLE_KINDS.map((kind) => (
          <Link
            key={kind}
            href={`/admin/articles?kind=${kind}`}
            className={`${styles.kindTab} ${activeKind === kind ? styles.kindTabActive : ''}`}
          >
            {KIND_LABELS[kind]}
          </Link>
        ))}
      </div>

      <div className={styles.filterBar}>
        {kindCategories.map((value, index) => (
          <Fragment key={value}>
            {index > 0 && <span className={styles.filterDivider}>|</span>}
            <Link
              href={`/admin/articles?kind=${activeKind}&category=${value}`}
              className={`${styles.filterBtn} ${activeFilter === value ? styles.filterBtnActive : ''}`}
            >
              {CATEGORY_LABELS[value]}
            </Link>
          </Fragment>
        ))}
      </div>

      {articles.length === 0 ? (
        <div className={styles.empty}>
          <p>아직 아티클이 없습니다.</p>
          <Link href={newHref} className={styles.emptyLink}>첫 번째 글 작성하기 →</Link>
        </div>
      ) : (
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>제목</th>
                <th>상태</th>
                <th>카테고리</th>
                <th>작성일</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {articles.map((article) => {
                const isPublished = article.status === 'published';
                const isPinned = !!article.pinned_at;
                return (
                  <tr key={article.id}>
                    <td className={styles.titleCell}>
                      {isPinned && <span className={styles.pinMark} title="고정됨">📌</span>}
                      {isPublished ? (
                        <a
                          href={articlePublicPath(article)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={styles.titleLink}
                        >
                          {article.title}
                        </a>
                      ) : (
                        <Link href={`/admin/articles/${article.id}/edit`} className={styles.titleLink}>
                          {article.title || '(제목 없음)'}
                        </Link>
                      )}
                    </td>
                    <td>
                      <span className={`${styles.status} ${isPublished ? styles.published : styles.draft}`}>
                        {isPublished ? '게시됨' : '임시저장'}
                      </span>
                    </td>
                    <td>
                      <span className={styles.category}>
                        {CATEGORY_LABELS[article.category] ?? article.category}
                      </span>
                    </td>
                    <td className={styles.dateCell}>
                      {new Date(article.created_at).toLocaleDateString('ko-KR')}
                    </td>
                    <td className={styles.actionsCell}>
                      <PinButton articleId={article.id} pinnedAt={article.pinned_at} />
                      <PublishButton articleId={article.id} status={article.status} />
                      <Link href={`/admin/articles/${article.id}/edit`} className={styles.editLink}>
                        수정
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
