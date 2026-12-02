"use client";

import { AlertTriangle, CheckCircle2, Clock3, LoaderCircle, MapPin, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Badge, Button, Card, Chip } from "@/components/ui";
import type { GeneratedItinerary, Product } from "@/features/travel-planner/types";
import { fetchTravelCatalog, isGeneratedItinerary, PLANNER_RESULT_STORAGE_KEY } from "./catalog-client";

function formatPrice(amount: number) {
  return `${amount.toLocaleString("ko-KR")}원`;
}

function getDateRange(start: string, end: string): string[] {
  const count = Math.max(0, Math.round((Date.parse(`${end}T00:00:00Z`) - Date.parse(`${start}T00:00:00Z`)) / 86_400_000));
  return Array.from({ length: count + 1 }, (_, index) => {
    const date = new Date(`${start}T00:00:00Z`);
    date.setUTCDate(date.getUTCDate() + index);
    return date.toISOString().slice(0, 10);
  });
}

function formatEndTime(startTime: string, durationMin: number): string {
  const [hours, minutes] = startTime.split(":").map(Number);
  const total = hours * 60 + minutes + durationMin;
  return `${String(Math.floor(total / 60) % 24).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
}

function getTimeOfDayLabel(startTime: string): string {
  const hour = Number(startTime.slice(0, 2));
  if (hour < 12) return "오전";
  if (hour < 17) return "오후";
  return "저녁";
}

function ItineraryResult() {
  const [result, setResult] = useState<GeneratedItinerary | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [activeDay, setActiveDay] = useState(0);
  const [status, setStatus] = useState<"loading" | "ready" | "missing" | "error">("loading");
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    async function loadResult() {
      try {
        const stored = window.sessionStorage.getItem(PLANNER_RESULT_STORAGE_KEY);
        if (!stored) {
          setStatus("missing");
          return;
        }
        const parsed: unknown = JSON.parse(stored);
        if (!isGeneratedItinerary(parsed)) {
          setStatus("missing");
          return;
        }
        const catalog = await fetchTravelCatalog(controller.signal);
        setResult(parsed);
        setProducts(catalog.products);
        setStatus("ready");
      } catch (caught: unknown) {
        if (caught instanceof DOMException && caught.name === "AbortError") return;
        setError(caught instanceof Error ? caught.message : "일정 결과를 불러오지 못했습니다.");
        setStatus("error");
      }
    }
    void loadResult();
    return () => controller.abort();
  }, []);

  const productMap = useMemo(() => new Map(products.map((product) => [product.productId, product])), [products]);

  if (status === "loading") return <div className="flex min-h-96 items-center justify-center gap-space-3 text-text-secondary" role="status"><LoaderCircle aria-hidden="true" className="animate-spin" />생성된 일정을 불러오고 있어요.</div>;
  if (status === "missing") return <div className="mx-auto max-w-planner space-y-space-4 rounded-lg bg-surface p-space-8 text-center"><h1 className="text-section-title font-bold">생성된 일정이 없습니다.</h1><p className="text-text-secondary">플래너에서 여행 조건을 입력하고 일정을 먼저 만들어 주세요.</p><Button asChild><Link href="/planner">플래너로 이동</Link></Button></div>;
  if (status === "error" || !result) return <div className="mx-auto max-w-planner space-y-space-4 rounded-lg bg-danger-background p-space-8 text-danger-text" role="alert"><h1 className="text-section-title font-bold">일정을 불러오지 못했어요.</h1><p>{error}</p><Button asChild variant="outline"><Link href="/planner">조건 다시 확인</Link></Button></div>;

  const dates = getDateRange(result.input.request.arrival.date, result.input.request.departure.date);
  const activeDate = dates[Math.min(activeDay, dates.length - 1)];
  const items = result.input.items
    .filter((item) => item.date === activeDate)
    .sort((left, right) => left.startTime.localeCompare(right.startTime));
  const lodging = result.input.lodging ? productMap.get(result.input.lodging.productId) : undefined;
  const isReservationBlocked = !result.validation.valid;

  return (
    <div className="grid gap-space-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="min-w-0 space-y-space-8">
        <section className="space-y-space-4">
          <Badge variant={result.validation.valid ? "success" : "danger"}>{result.validation.valid ? "실제 카탈로그 검증 통과" : "검증 실패"}</Badge>
          <h1 className="text-page-title font-bold">해온시 맞춤 여행 일정</h1>
          <p className="text-body-large text-text-secondary">{result.input.request.arrival.date}부터 {result.input.request.departure.date}까지, 실제 상품 ID와 날짜별 재고를 기준으로 생성했습니다.</p>
        </section>

        <div aria-label="여행 날짜" className="flex gap-space-2 overflow-x-auto pb-space-2" role="tablist">{dates.map((date, index) => <Chip aria-selected={activeDay === index} key={date} onClick={() => setActiveDay(index)} role="tab" selected={activeDay === index}>{index + 1}일차 · {date.slice(5)}</Chip>)}</div>

        <section aria-labelledby="itinerary-title" className="space-y-space-6">
          <div><p className="text-label font-semibold text-accent">DAY {activeDay + 1}</p><h2 className="text-section-title font-bold" id="itinerary-title">{activeDate} 일정</h2></div>
          {items.length === 0 ? <Card><p className="text-text-secondary">이 날짜에는 배치된 체험·식당 상품이 없습니다.</p></Card> : <ol className="space-y-space-4">{items.map((item, index) => {
            const product = productMap.get(item.productId);
            return <li className="relative flex gap-space-4" key={`${item.productId}-${item.date}-${item.startTime}`}><div className="flex w-16 shrink-0 flex-col items-end"><time className="font-semibold tabular-nums text-accent">{item.startTime}</time><span className="mt-space-1 text-caption text-text-tertiary">{getTimeOfDayLabel(item.startTime)}</span></div><div className="relative flex w-4 shrink-0 justify-center"><span aria-hidden="true" className="mt-2 size-3 rounded-full bg-accent ring-4 ring-accent-subtle" />{index < items.length - 1 ? <span aria-hidden="true" className="absolute bottom-[-1.5rem] top-6 w-px bg-divider" /> : null}</div><article className="min-w-0 flex-1 rounded-lg bg-surface p-space-4"><div className="space-y-space-2"><div className="flex flex-wrap items-center gap-space-2"><Badge variant="neutral">{product?.category ?? "상품"}</Badge><span className="font-mono text-caption text-text-tertiary">{item.productId}</span></div><h3 className="text-heading font-semibold">{product?.name ?? "상품 정보를 확인할 수 없습니다."}</h3>{product ? <p className="flex flex-wrap gap-x-space-3 text-body text-text-secondary"><span className="inline-flex items-center gap-space-1"><MapPin aria-hidden="true" size={16} />{product.area}</span><span className="inline-flex items-center gap-space-1"><Clock3 aria-hidden="true" size={16} />{item.startTime}–{formatEndTime(item.startTime, product.durationMin)}</span></p> : null}<p className="text-label font-medium">수량 {item.quantity ?? 1} · {product ? `${formatPrice(product.price)} / ${product.priceUnit}` : "가격 정보 없음"}</p></div></article></li>;
          })}</ol>}
          {lodging ? <Card><p className="text-caption font-semibold text-accent">숙박</p><h3 className="mt-space-1 text-heading font-semibold">{lodging.name}</h3><p className="mt-space-2 text-body text-text-secondary">{lodging.productId} · {result.input.lodging?.nights}박 · {result.input.lodging?.rooms ?? 1}실 · {lodging.area}</p></Card> : null}
        </section>

        <section className="space-y-space-4"><h2 className="text-section-title font-bold">재고·운영시간·예산 검증</h2><Card>{result.validation.failures.length === 0 ? <p className="flex items-center gap-space-2 text-success-text"><CheckCircle2 aria-hidden="true" size={19} />모든 검증 조건을 통과했습니다.</p> : <ul className="space-y-space-3">{result.validation.failures.map((failure, index) => <li className="flex gap-space-2 text-danger-text" key={`${failure.code}-${failure.productId ?? "request"}-${failure.date ?? index}`}><AlertTriangle aria-hidden="true" className="mt-0.5 shrink-0" size={18} /><span><strong className="font-semibold">{failure.code}</strong> · {failure.message}{failure.productId ? ` (${failure.productId})` : ""}</span></li>)}</ul>}</Card></section>
      </div>

      <aside className="h-fit space-y-space-4 rounded-lg bg-surface p-space-6 lg:sticky lg:top-space-6"><h2 className="text-heading font-semibold">예약 요약</h2><dl className="space-y-space-3 text-body"><div className="flex justify-between gap-space-3"><dt className="text-text-secondary">전체 예산</dt><dd className="font-medium">{formatPrice(result.input.request.budget)}</dd></div><div className="flex justify-between gap-space-3"><dt className="text-text-secondary">예상 상품 금액</dt><dd className="font-medium">{formatPrice(result.validation.total)}</dd></div><div className="flex justify-between gap-space-3 border-t border-divider pt-space-3"><dt className="font-medium">잔여 예산</dt><dd className="font-semibold text-accent">{formatPrice(result.validation.budgetRemaining)}</dd></div></dl><p className="flex items-start gap-space-2 rounded-md bg-surface-subtle p-space-3 text-caption text-text-secondary"><ShieldCheck aria-hidden="true" className="mt-0.5 shrink-0" size={16} />실제 결제 전 공급사 최종 확인이 필요합니다.</p><Button asChild className="w-full" variant="outline"><Link href="/planner">조건 수정</Link></Button><Button asChild={!isReservationBlocked} className="w-full" disabled={isReservationBlocked} size="lg">{isReservationBlocked ? <span>예약 확인 불가</span> : <Link href="/checkout">예약 확인</Link>}</Button>{isReservationBlocked ? <p className="text-caption text-danger-text">검증 실패 항목을 해결한 뒤 예약할 수 있습니다.</p> : null}</aside>
    </div>
  );
}

export { ItineraryResult };
