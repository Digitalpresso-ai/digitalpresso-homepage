import type { CSSProperties, ReactNode } from 'react';
import shared from './landing.module.css';

/** Stagger delay for `data-r` reveals and `.fadeUp` entrances (seconds). */
export function delay(seconds: number): CSSProperties {
  return { '--d': `${seconds}s` } as CSSProperties;
}

/**
 * Tags used by the `landing.*` messages with next-intl `t.rich`.
 * `<br></br>` marks a designed line break (hidden on narrow screens by the
 * section's CSS); `<em>` is the blue keyword in section titles; `<b>` bold; `<grad>` the
 * animated blue gradient; `<nb>` a no-break phrase;
 * `<cyan>` / `<yellow>` are the banner title gradients.
 */
export function richTags(classes: { cyan?: string; yellow?: string } = {}) {
  return {
    br: () => <br />,
    em: (chunks: ReactNode) => <em>{chunks}</em>,
    b: (chunks: ReactNode) => <b>{chunks}</b>,
    grad: (chunks: ReactNode) => <span className={shared.grad}>{chunks}</span>,
    // Keeps a phrase on one line, so a title breaks between phrases instead of
    // mid-word (used where CJK copy would otherwise split e.g. "项目" → "项/目").
    nb: (chunks: ReactNode) => <span style={{ whiteSpace: 'nowrap' }}>{chunks}</span>,
    cyan: (chunks: ReactNode) => <span className={classes.cyan}>{chunks}</span>,
    yellow: (chunks: ReactNode) => <span className={classes.yellow}>{chunks}</span>,
  };
}
