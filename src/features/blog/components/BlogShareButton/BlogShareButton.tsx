'use client';

import { useState } from 'react';
import styles from './BlogShareButton.module.css';

interface BlogShareButtonProps {
  label: string;
  copiedLabel: string;
}

/** 현재 글 주소를 클립보드에 복사한다. */
export function BlogShareButton({ label, copiedLabel }: BlogShareButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleClick = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // 클립보드 권한이 없으면 조용히 무시 (주소창에서 직접 복사 가능)
    }
  };

  return (
    <button type="button" onClick={handleClick} className={styles.button} aria-live="polite">
      <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" className={styles.icon}>
        <path
          d="M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1.5 1.5M14 11a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1.5-1.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {copied ? copiedLabel : label}
    </button>
  );
}
