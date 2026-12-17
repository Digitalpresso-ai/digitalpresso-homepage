// app/[locale]/products/manufacturing/page.tsx

import type { Metadata } from "next";
import { ProductDetailPage } from "@/src/features/products/components/ProductDetail/ProductDetailPage";
import { buildPageMetadata, isAppLocale, type AppLocale } from "@/lib/seo";

interface ManufacturingPageProps {
  params: Promise<{ locale: string }>;
}

const MANUFACTURING_META: Record<AppLocale, { title: string; description: string }> = {
  ko: {
    title: "Rename DX | 제조 현장 기록·표준화 - 디지털프레소",
    description:
      "QR 한 번이면 자재 입고부터 조립, 출하 시험, 성적서까지 제품의 모든 이력이 자동으로 남습니다. 제조 현장 기록·표준화 서비스 Rename DX.",
  },
  en: {
    title: "Rename DX | Manufacturing Records & Standardization - digitalPresso",
    description:
      "One QR scan records every product's history automatically — from receiving to assembly, shipping tests and certificates. Rename DX by digitalPresso.",
  },
  zh: {
    title: "Rename DX | 制造现场记录·标准化 - digitalPresso",
    description:
      "扫一次二维码，从物料入库到组装、出货检验、成绩书，产品的全部履历自动留存。digitalPresso的制造现场记录·标准化服务 Rename DX。",
  },
  ja: {
    title: "Rename DX | 製造現場の記録・標準化 - digitalPresso",
    description:
      "QRひとつで、資材の入庫から組立、出荷試験、成績書まで製品のすべての履歴が自動で残ります。digitalPressoの製造現場記録・標準化サービス Rename DX。",
  },
};

export async function generateMetadata({
  params,
}: ManufacturingPageProps): Promise<Metadata> {
  const { locale } = await params;
  const safeLocale: AppLocale = isAppLocale(locale) ? locale : "ko";
  const content = MANUFACTURING_META[safeLocale];

  return buildPageMetadata({
    locale: safeLocale,
    path: "/products/manufacturing",
    title: content.title,
    description: content.description,
  });
}

export default function ManufacturingPage() {
  return (
    <main>
      <ProductDetailPage productKey="dx" />
    </main>
  );
}
