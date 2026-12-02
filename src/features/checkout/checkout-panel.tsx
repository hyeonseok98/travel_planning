"use client";

import { CheckCircle2, CreditCard, Info, LoaderCircle } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Button, Card } from "@/components/ui";
import type { GeneratedItinerary, Product } from "@/features/travel-planner/types";
import { fetchTravelCatalog, isGeneratedItinerary, PLANNER_RESULT_STORAGE_KEY } from "@/features/planner/catalog-client";

function formatPrice(amount: number) {
  return `${amount.toLocaleString("ko-KR")}원`;
}

function CheckoutPanel() {
  const [completed, setCompleted] = useState(false);
  const [result, setResult] = useState<GeneratedItinerary | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "missing" | "error">("loading");

  useEffect(() => {
    const controller = new AbortController();
    async function loadCheckout() {
      try {
        const stored = window.sessionStorage.getItem(PLANNER_RESULT_STORAGE_KEY);
        const parsed: unknown = stored ? JSON.parse(stored) : undefined;
        if (!isGeneratedItinerary(parsed) || !parsed.validation.valid) {
          setStatus("missing");
          return;
        }
        const catalog = await fetchTravelCatalog(controller.signal);
        setResult(parsed);
        setProducts(catalog.products);
        setStatus("ready");
      } catch (error: unknown) {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setStatus("error");
      }
    }
    void loadCheckout();
    return () => controller.abort();
  }, []);

  const productMap = useMemo(() => new Map(products.map((product) => [product.productId, product])), [products]);
  const costMap = useMemo(() => {
    const costs = new Map<string, number>();
    for (const line of result?.validation.costs ?? []) costs.set(line.productId, (costs.get(line.productId) ?? 0) + line.amount + line.additionalFee);
    return costs;
  }, [result]);

  if (status === "loading") return <div className="flex min-h-96 items-center justify-center gap-space-3 text-text-secondary" role="status"><LoaderCircle aria-hidden="true" className="animate-spin" />예약 정보를 확인하고 있어요.</div>;
  if (status === "missing") return <Card className="mx-auto max-w-planner space-y-space-4 text-center"><h1 className="text-section-title font-bold">예약 가능한 일정이 없습니다.</h1><p className="text-text-secondary">검증을 통과한 일정을 먼저 생성해 주세요.</p><Button asChild><Link href="/planner">플래너로 이동</Link></Button></Card>;
  if (status === "error" || !result) return <Card className="mx-auto max-w-planner space-y-space-4 text-center"><h1 className="text-section-title font-bold">예약 정보를 불러오지 못했어요.</h1><Button asChild variant="outline"><Link href="/planner/result">결과로 돌아가기</Link></Button></Card>;

  if (completed) {
    return <Card className="mx-auto max-w-planner space-y-space-4 text-center"><CheckCircle2 aria-hidden="true" className="mx-auto text-success-text" size={40} /><h1 className="text-page-title font-bold">모의 예약이 완료됐어요</h1><p className="text-body-large text-text-secondary">실제 결제나 공급사 예약은 진행되지 않았습니다.</p><Button asChild variant="outline"><Link href="/">홈으로 이동</Link></Button></Card>;
  }

  const lodging = result.input.lodging ? productMap.get(result.input.lodging.productId) : undefined;
  return (
    <div className="mx-auto max-w-planner space-y-space-8">
      <div className="space-y-space-3"><p className="text-label font-semibold text-accent">CHECKOUT</p><h1 className="text-page-title font-bold">예약 확인</h1><p className="flex items-center gap-space-2 text-body text-text-secondary"><Info aria-hidden="true" size={18} />PoC 모의 예약 화면입니다. 실제 결제는 진행되지 않습니다.</p></div>
      <Card className="space-y-space-6"><div className="flex items-center gap-space-3"><CreditCard aria-hidden="true" className="text-accent" size={24} /><h2 className="text-heading font-semibold">예약 상품</h2></div><ul className="space-y-space-4">{result.input.items.map((item) => { const product = productMap.get(item.productId); return <li className="flex items-start justify-between gap-space-4 border-t border-divider pt-space-4 first:border-t-0 first:pt-0" key={`${item.productId}-${item.date}-${item.startTime}`}><span><span className="block font-medium">{product?.name ?? item.productId}</span><span className="font-mono text-caption text-text-tertiary">{item.date} {item.startTime} · {item.productId} · 수량 {item.quantity ?? 1}</span></span><span className="shrink-0 font-medium">{formatPrice(costMap.get(item.productId) ?? 0)}</span></li>; })}{lodging && result.input.lodging ? <li className="flex items-start justify-between gap-space-4 border-t border-divider pt-space-4"><span><span className="block font-medium">{lodging.name}</span><span className="font-mono text-caption text-text-tertiary">{lodging.productId} · {result.input.lodging.nights}박 · {result.input.lodging.rooms ?? 1}실</span></span><span className="shrink-0 font-medium">{formatPrice(costMap.get(lodging.productId) ?? 0)}</span></li> : null}</ul></Card>
      <Card className="space-y-space-3"><h2 className="text-heading font-semibold">결제 예정 금액</h2><div className="flex justify-between text-body"><span className="text-text-secondary">상품 및 추가 비용</span><span>{formatPrice(result.validation.total)}</span></div><div className="flex justify-between border-t border-divider pt-space-3 text-body-large font-semibold"><span>최종 결제 예정</span><span className="text-accent">{formatPrice(result.validation.total)}</span></div><p className="text-caption text-text-tertiary">현장결제 여부는 각 상품의 추가 비용 안내를 최종 확인해야 합니다.</p></Card>
      <Button className="w-full" onClick={() => setCompleted(true)} size="lg">모의 예약 완료</Button>
    </div>
  );
}

export { CheckoutPanel };
