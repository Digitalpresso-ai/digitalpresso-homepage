import shared from '@/src/features/home/components/Landing/landing.module.css';
import { LandingCta } from '@/src/features/home/components/Landing/LandingCta';
import { LandingMotion } from '@/src/features/home/components/Landing/LandingMotion';
import { ScrollTopButton } from '@/src/features/home/components/Landing/ScrollTopButton';
import { PRODUCTS, type ProductKey } from './productConfig';
import { ProductAdoption } from './ProductAdoption';
import { ProductEffects } from './ProductEffects';
import { ProductFeatures } from './ProductFeatures';
import { FEATURES_ANCHOR_ID, ProductHero } from './ProductHero';
import { ProductProblem } from './ProductProblem';
import { ProductSolution } from './ProductSolution';

/** Rename DP (/products/construction) and Rename DX (/products/manufacturing). */
export function ProductDetailPage({ productKey }: { productKey: ProductKey }) {
  const product = PRODUCTS[productKey];

  return (
    <LandingMotion>
      <div className={shared.frame}>
        <ProductHero product={product} />
      </div>

      <ProductProblem product={product} />

      <div className={`${shared.frame} ${shared.frameFlush}`}>
        <ProductSolution product={product} />
      </div>

      <ProductFeatures product={product} anchorId={FEATURES_ANCHOR_ID} />

      <div className={`${shared.frame} ${shared.frameFlush}`}>
        <ProductEffects product={product} />
      </div>

      <ProductAdoption productKey={productKey} />

      <div className={`${shared.frame} ${shared.frameFlush}`}>
        <LandingCta />
      </div>

      <ScrollTopButton />
    </LandingMotion>
  );
}
