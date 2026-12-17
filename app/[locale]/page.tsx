// app/[locale]/page.tsx

import type { Metadata } from "next";
import { LandingPage } from '@/src/features/home/components/Landing/LandingPage';
import { buildPageMetadata, isAppLocale, type AppLocale } from '@/lib/seo';

interface HomePageProps {
  params: Promise<{ locale: string }>;
}

const HOME_META: Record<AppLocale, { title: string; description: string }> = {
  ko: {
    title: "디지털프레소(digitalPresso) | AI 현장기록 자동화 RENAME DP · RENAME DX",
    description:
      "찍고 스캔하면, 현장서류부터 로봇학습데이터까지 책임집니다. 건설은 사진과 음성으로(RENAME DP), 제조는 QR 스캔으로(RENAME DX) 현장 기록을 자동화합니다.",
  },
  en: {
    title: "digitalPresso (디지털프레소) | AI Field Record Automation — RENAME DP · RENAME DX",
    description:
      "Snap it, scan it — from site paperwork to robot training data. digitalPresso automates field records with photos and voice for construction (RENAME DP) and QR scans for manufacturing (RENAME DX).",
  },
  zh: {
    title: "digitalPresso（디지털프레소）| AI现场记录自动化 RENAME DP · RENAME DX",
    description:
      "拍一拍、扫一扫，从现场文件到机器人训练数据全部交给我们。建筑用照片和语音（RENAME DP），制造用二维码扫描（RENAME DX），实现现场记录自动化。",
  },
  ja: {
    title: "digitalPresso (디지털프레소) | AI現場記録の自動化 RENAME DP · RENAME DX",
    description:
      "撮ってスキャンするだけで、現場書類からロボット学習データまで。建設は写真と音声で（RENAME DP）、製造はQRスキャンで（RENAME DX）現場記録を自動化します。",
  },
};

export async function generateMetadata({
  params,
}: HomePageProps): Promise<Metadata> {
  const { locale } = await params;
  const safeLocale: AppLocale = isAppLocale(locale) ? locale : "ko";
  const content = HOME_META[safeLocale];

  return buildPageMetadata({
    locale: safeLocale,
    path: "/",
    title: content.title,
    description: content.description,
    image: "/images/bg_main_hero.png",
  });
}

export default function HomePage() {
  return (
    <main>
      <LandingPage />
    </main>
  );
}
