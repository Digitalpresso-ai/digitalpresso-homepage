// Static (non-text) data for the Rename DP / Rename DX detail pages.
// Copy lives in messages under `productDetail.{dp|dx}`; indices here are
// 1-based to match those message keys.

export type ProductKey = 'dp' | 'dx';

interface Img {
  src: string;
  width: number;
  height: number;
}

/** How a feature tab's screenshot is framed (same variants as the reference HTML). */
export type FeatureShot =
  | { kind: 'screen'; image: Img; phone?: Img } // dashboard on navy grid, optional phone overlay
  | { kind: 'tablet'; image: Img } // device mock with its own frame
  | { kind: 'full'; image: Img }; // pre-composed artwork filling the frame

export interface ProductConfig {
  key: ProductKey;
  hero: { bg: string; logo: Img; dashboard: Img; phone?: Img };
  problemImages: Img[];
  solution: { kind: 'flow'; images: Img[] } | { kind: 'steps'; images: Img[] };
  features: FeatureShot[];
  /** Effect card values (percent). Decimals count up with the same precision. */
  effects: string[];
}

const photo = (src: string, width = 960, height = 720): Img => ({ src, width, height });
const dash = (src: string, height = 995): Img => ({ src, width: 1600, height });
const phone = (src: string): Img => ({ src, width: 480, height: 985 });

const DP = '/images/products/dp';
const DX = '/images/products/dx';

export const PRODUCTS: Record<ProductKey, ProductConfig> = {
  dp: {
    key: 'dp',
    hero: {
      bg: `${DP}/hero.webp`,
      logo: { src: `${DP}/logo-white.webp`, width: 900, height: 156 },
      dashboard: dash(`${DP}/hero-dashboard.webp`, 987),
    },
    problemImages: [1, 2, 3, 4].map((n) => photo(`${DP}/problem-${n}.webp`)),
    solution: {
      kind: 'steps',
      images: [1, 2, 3].map((n) => ({ src: `${DP}/step-${n}.webp`, width: 900, height: 541 })),
    },
    features: [1, 2, 3, 4, 5, 6, 7].map((n) => ({
      kind: 'full' as const,
      image: { src: `${DP}/feature-${n}.webp`, width: 1400, height: 877 },
    })),
    effects: ['90', '96', '35', '48'],
  },
  dx: {
    key: 'dx',
    hero: {
      bg: `${DX}/hero.webp`,
      logo: { src: `${DX}/logo-white.webp`, width: 900, height: 155 },
      dashboard: dash(`${DX}/hero-dashboard.webp`),
      phone: { src: `${DX}/hero-phone.webp`, width: 482, height: 989 },
    },
    problemImages: [
      photo(`${DX}/problem-1.webp`),
      photo(`${DX}/problem-2.webp`, 800, 800),
      photo(`${DX}/problem-3.webp`),
      photo(`${DX}/problem-4.webp`),
    ],
    solution: { kind: 'flow', images: [1, 2, 3, 4, 5].map((n) => phone(`${DX}/flow-${n}.webp`)) },
    features: [
      { kind: 'screen', image: dash(`${DX}/feature-1.webp`), phone: phone(`${DX}/feature-1-phone.webp`) },
      { kind: 'tablet', image: { src: `${DX}/feature-2.webp`, width: 1226, height: 891 } },
      { kind: 'screen', image: dash(`${DX}/feature-3.webp`) },
      { kind: 'screen', image: dash(`${DX}/feature-4.webp`) },
      { kind: 'screen', image: dash(`${DX}/feature-5.webp`), phone: phone(`${DX}/feature-5-phone.webp`) },
      { kind: 'screen', image: dash(`${DX}/feature-6.webp`) },
      { kind: 'screen', image: dash(`${DX}/feature-7.webp`) },
    ],
    effects: ['90', '43.5', '30', '15.5'],
  },
};
