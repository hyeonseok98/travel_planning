import { CalendarDays, ChevronRight, MapPin, Sparkles } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { PageContainer, SectionHeading, ServiceHeader } from "@/components/layouts";
import { Badge, Button, Chip } from "@/components/ui";
import { TravelProductCard } from "@/features/home/travel-product-card";
import { getMockProducts } from "@/features/planner/mock-data";

export default function Home() {
  const products = getMockProducts();

  return (
    <main className="min-h-dvh bg-page-background">
      <ServiceHeader />
      <section className="relative isolate overflow-hidden bg-text-primary py-space-16 text-text-inverse sm:py-space-24">
        <Image alt="바다를 바라보는 해온시 해안" className="-z-20 object-cover opacity-45" fill priority sizes="100vw" src="https://images.unsplash.com/photo-1473116763249-2faaef81ccda?auto=format&fit=crop&w=2000&q=85" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-text-primary/60" />
        <PageContainer>
          <div className="max-w-2xl space-y-space-6">
            <Badge variant="info">해온시 여행 PoC</Badge>
            <div className="space-y-space-4">
              <p className="flex items-center gap-space-2 text-label font-medium text-accent-muted"><MapPin aria-hidden="true" size={18} />지금은 해온시 여행만 계획할 수 있어요</p>
              <h1 className="text-display font-bold">취향과 예산에 맞춘<br />나만의 해온시 여행</h1>
              <p className="max-w-xl text-body-large text-text-inverse/90">복잡한 조건을 알려 주시면, 여행에 집중할 수 있도록 동선을 제안해 드립니다.</p>
            </div>
            <Button asChild size="lg"><Link href="/planner">여행 계획 시작하기 <ChevronRight aria-hidden="true" size={20} /></Link></Button>
          </div>
        </PageContainer>
      </section>

      <PageContainer className="space-y-space-16 py-space-16 sm:py-space-24">
        <section className="grid gap-space-6 lg:grid-cols-[1fr_1.4fr] lg:items-end">
          <SectionHeading eyebrow="TRAVEL THEME" title="어떤 여행을 원하세요?" description="좋아하는 테마를 고르면 플래너에서 더 자세한 조건을 이어서 받을 수 있어요." />
          <div className="flex flex-wrap gap-space-2"><Chip selected>맛집</Chip><Chip>자연</Chip><Chip>체험</Chip><Chip>야경</Chip></div>
        </section>

        <section className="space-y-space-6">
          <div className="flex items-end justify-between gap-space-4"><SectionHeading eyebrow="HAEON PICKS" title="해온시 추천 상품" /><p className="text-caption text-text-tertiary">현재 Mock 상품 데이터</p></div>
          <div className="grid gap-space-6 md:grid-cols-2 lg:grid-cols-3">{products.map((product) => <TravelProductCard key={product.id} product={product} />)}</div>
        </section>

        <section className="flex flex-col gap-space-6 rounded-xl bg-accent-subtle p-space-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex gap-space-3"><CalendarDays aria-hidden="true" className="shrink-0 text-accent" size={28} /><div><h2 className="text-heading font-semibold text-text-primary">5단계로 완성하는 여행 조건</h2><p className="mt-space-1 text-body text-text-secondary">인원부터 숙소 취향까지 차근차근 알려 주세요.</p></div></div>
          <Button asChild variant="primary"><Link href="/planner"><Sparkles aria-hidden="true" size={18} />플래너 열기</Link></Button>
        </section>
      </PageContainer>
    </main>
  );
}