import shared from './landing.module.css';
import { LandingBanner } from './LandingBanner';
import { LandingCta } from './LandingCta';
import { LandingHero } from './LandingHero';
import { LandingMotion } from './LandingMotion';
import { LandingPartners } from './LandingPartners';
import { LandingProducts } from './LandingProducts';
import { LandingVerify } from './LandingVerify';
import { LandingWhy } from './LandingWhy';
import { ScrollTopButton } from './ScrollTopButton';

/** Main landing page (Figma "Landing Page" 1078:8074). */
export function LandingPage() {
  return (
    <LandingMotion>
      <div className={shared.frame}>
        <LandingHero />
        <LandingProducts />
        <LandingBanner />
      </div>

      <LandingWhy />

      <div className={`${shared.frame} ${shared.frameFlush}`}>
        <LandingVerify />
      </div>

      <LandingPartners />

      <div className={`${shared.frame} ${shared.frameFlush}`}>
        <LandingCta />
      </div>

      <ScrollTopButton />
    </LandingMotion>
  );
}
