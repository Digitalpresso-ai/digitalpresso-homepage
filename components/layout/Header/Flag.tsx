// Small flag marks for the language selector (same artwork as the reference HTML).
import type { Locale } from '@/i18n/routing';

interface FlagProps {
  locale: Locale;
  className?: string;
}

export function Flag({ locale, className }: FlagProps) {
  return (
    <svg className={className} viewBox="0 0 30 20" aria-hidden="true" focusable="false">
      {locale === 'ko' && (
        <>
          <rect width="30" height="20" fill="#fff" />
          <circle cx="15" cy="10" r="5" fill="#cd2e3a" />
          <path d="M10 10a5 5 0 0 0 10 0 2.5 2.5 0 0 0-5 0 2.5 2.5 0 0 1-5 0" fill="#0047a0" />
          <g stroke="#000" strokeWidth="1.1">
            <path d="M4.5 4.5l3-3M5.5 5.5l3-3M6.5 6.5l3-3M20.5 16.5l3-3M21.5 17.5l3-3M22.5 18.5l3-3M4.5 15.5l3 3M5.5 14.5l3 3M6.5 13.5l3 3M20.5 3.5l3 3M21.5 2.5l3 3M22.5 1.5l3 3" />
          </g>
        </>
      )}
      {locale === 'en' && (
        <>
          <rect width="30" height="20" fill="#b22234" />
          <g fill="#fff">
            <rect y="1.54" width="30" height="1.54" />
            <rect y="4.62" width="30" height="1.54" />
            <rect y="7.7" width="30" height="1.54" />
            <rect y="10.78" width="30" height="1.54" />
            <rect y="13.86" width="30" height="1.54" />
            <rect y="16.94" width="30" height="1.54" />
          </g>
          <rect width="13" height="10.8" fill="#3c3b6e" />
        </>
      )}
      {locale === 'ja' && (
        <>
          <rect width="30" height="20" fill="#fff" />
          <circle cx="15" cy="10" r="6" fill="#bc002d" />
        </>
      )}
      {locale === 'zh' && (
        <>
          <rect width="30" height="20" fill="#de2910" />
          <g fill="#ffde00">
            <path d="M5 2.6l1.06 3.26H9.5L6.72 7.88l1.06 3.26L5 9.12 2.22 11.14l1.06-3.26L.5 5.86h3.44z" />
            <circle cx="10.2" cy="2.2" r=".75" />
            <circle cx="12" cy="4.2" r=".75" />
            <circle cx="12" cy="6.9" r=".75" />
            <circle cx="10.2" cy="8.9" r=".75" />
          </g>
        </>
      )}
    </svg>
  );
}
