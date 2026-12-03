'use client';

import { useEffect, useState } from 'react';
import type { TocItem } from '../../lib/blogContent';
import styles from './BlogToc.module.css';

interface BlogTocProps {
  items: TocItem[];
  title: string;
}

/** 본문 소제목 목차. 데스크톱에서는 왼쪽에 고정되고, 읽고 있는 섹션을 강조한다. */
export function BlogToc({ items, title }: BlogTocProps) {
  const [activeId, setActiveId] = useState<string | null>(items[0]?.id ?? null);

  useEffect(() => {
    const headings = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);
    if (headings.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActiveId(visible[0].target.id);
      },
      // 화면 상단 30% 영역에 들어온 소제목을 "읽는 중"으로 본다
      { rootMargin: '-80px 0px -70% 0px' },
    );
    headings.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [items]);

  return (
    <nav className={styles.toc} aria-label={title}>
      <p className={styles.title}>{title}</p>
      <ol className={styles.list}>
        {items.map((item) => (
          <li key={item.id} className={item.depth === 2 ? styles.sub : undefined}>
            <a
              href={`#${item.id}`}
              className={`${styles.link} ${activeId === item.id ? styles.active : ''}`}
            >
              {item.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
