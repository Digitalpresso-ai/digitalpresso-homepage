// app/[locale]/products/construction/page.tsx
//
// Rename DP(건설 현장 기록 자동화) 제품 소개 페이지.

import type { Metadata } from "next";
import { ProductDetailPage } from "@/src/features/products/components/ProductDetail/ProductDetailPage";
import { buildPageMetadata, isAppLocale, type AppLocale } from '@/lib/seo';

interface ConstructionPageProps {
  params: Promise<{ locale: string }>;
}

const CONSTRUCTION_META: Record<AppLocale, { title: string; description: string }> = {
  ko: {
    title: "Rename DP | 건설 현장 기록 자동화 - 디지털프레소",
    description:
      "도면에서 위치와 공종을 고르고 촬영하면, AI가 시공 기록을 남기고 작업일보 초안까지 만들어 드립니다. 건설 현장 기록 자동화 서비스 Rename DP.",
  },
  en: {
    title: "Rename DP | Construction Field Record Automation - digitalPresso",
    description:
      "Pick a location and trade on the drawing and shoot — AI logs the construction record and drafts the daily work report. Rename DP by digitalPresso.",
  },
  zh: {
    title: "Rename DP | 建筑现场记录自动化 - digitalPresso",
    description:
      "在图纸上选择位置和工种后拍照，AI即可留存施工记录并生成工作日报初稿。digitalPresso的建筑现场记录自动化服务 Rename DP。",
  },
  ja: {
    title: "Rename DP | 建設現場記録の自動化 - digitalPresso",
    description:
      "図面で位置と工種を選んで撮影すると、AIが施工記録を残し作業日報の下書きまで作成します。digitalPressoの建設現場記録自動化サービス Rename DP。",
  },
};

export async function generateMetadata({
  params,
}: ConstructionPageProps): Promise<Metadata> {
  const { locale } = await params;
  const safeLocale: AppLocale = isAppLocale(locale) ? locale : "ko";
  const content = CONSTRUCTION_META[safeLocale];

  return buildPageMetadata({
    locale: safeLocale,
    path: "/products/construction",
    title: content.title,
    description: content.description,
    image: "/images/bg_main_hero.png",
  });
}

export default function ConstructionPage() {
  return (
    <main>
      <ProductDetailPage productKey="dp" />
    </main>
  );
}
