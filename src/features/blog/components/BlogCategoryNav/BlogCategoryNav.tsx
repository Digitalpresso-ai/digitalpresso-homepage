import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { BLOG_CATEGORIES } from '@/backend/article/domain/articleKinds';
import styles from './BlogCategoryNav.module.css';

export type BlogTab = (typeof BLOG_CATEGORIES)[number] | 'all';

interface BlogCategoryNavProps {
  activeTab: BlogTab;
  counts: Record<BlogTab, number>;
}

const TABS: BlogTab[] = ['all', ...BLOG_CATEGORIES];

/** 소식(/news) 페이지 탭과 같은 모양의 카테고리 탭. 선택된 탭에만 글 개수를 보여준다. */
export async function BlogCategoryNav({ activeTab, counts }: BlogCategoryNavProps) {
  const t = await getTranslations('blogPage');
  const countSuffix = t('countSuffix');

  return (
    <nav className={styles.tabList} aria-label="Blog categories">
      {TABS.map((tab) => {
        const isActive = tab === activeTab;
        return (
          <Link
            key={tab}
            href={tab === 'all' ? '/blog' : { pathname: '/blog', query: { category: tab } }}
            className={isActive ? styles.tabActive : styles.tab}
            aria-current={isActive ? 'page' : undefined}
            scroll={false}
          >
            {t(`tabs.${tab}`)}
            {isActive && counts[tab] > 0 && (
              <span className={styles.count}>
                {counts[tab]}
                {countSuffix}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
