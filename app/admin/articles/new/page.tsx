import ArticleEditor from '@/src/features/admin/components/ArticleEditor/ArticleEditor';
import { isArticleKind } from '@/backend/article/domain/articleKinds';
import styles from './page.module.css';

export const metadata = { title: '새 아티클 — Digitalpresso Admin' };

interface Props {
  searchParams: Promise<{ kind?: string }>;
}

export default async function NewArticlePage({ searchParams }: Props) {
  const { kind: kindParam } = await searchParams;
  const kind = isArticleKind(kindParam) ? kindParam : 'news';

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>{kind === 'blog' ? '새 블로그 글' : '새 아티클'}</h1>
      <ArticleEditor kind={kind} />
    </div>
  );
}
