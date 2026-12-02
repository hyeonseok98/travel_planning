"use client";

import { AlertTriangle, CheckCircle2, ChevronDown, Clock3, MapPin, PencilLine, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Badge, Button, Card, Chip } from "@/components/ui";
import { getMockItineraryResult, getMockProducts } from "./mock-data";
import type { ItineraryItem, ValidationItem } from "./types";

function formatPrice(amount: number) {
  return `${amount.toLocaleString("ko-KR")}원`;
}

function ValidationStatus({ item }: { item: ValidationItem }) {
  const isFailed = item.status === "fail";
  const isWarning = item.status === "warning";
  const icon = isFailed || isWarning ? <AlertTriangle aria-hidden="true" size={18} /> : <CheckCircle2 aria-hidden="true" size={18} />;
  const colorClass = isFailed ? "text-danger-text" : isWarning ? "text-warning-text" : "text-success-text";

  return <li className={`flex gap-space-2 text-body ${colorClass}`}>{icon}<span><strong className="font-semibold">{item.label}</strong> · {item.detail}</span></li>;
}

function ItineraryResult() {
  const router = useRouter();
  const [result, setResult] = useState(getMockItineraryResult);
  const [activeDay, setActiveDay] = useState(0);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [revalidationMessage, setRevalidationMessage] = useState<string | null>(null);
  const products = getMockProducts();
  const day = result.days[activeDay];
  const isReservationBlocked = result.validation.some((item) => item.status === "fail");

  function replaceItem(item: ItineraryItem, productId: string) {
    const alternative = products.find((product) => product.id === productId);
    if (!alternative) {
      return;
    }

    setResult((current) => ({
      ...current,
      days: current.days.map((currentDay) => ({
        ...currentDay,
        items: currentDay.items.map((currentItem) => currentItem.id === item.id ? { ...currentItem, ...alternative } : currentItem),
      })),
    }));
    setEditingItemId(null);
    setRevalidationMessage("Mock 재검증을 완료했습니다. 대체 상품의 운영시간과 예산 조건을 확인했습니다.");
  }

  return (
    <div className="grid gap-space-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div className="min-w-0 space-y-space-8">
        <section className="space-y-space-4"><Badge variant="info">Mock 일정 · 실제 예약 전 API 검증 필요</Badge><h1 className="text-page-title font-bold text-text-primary">해온시에서 보내는 1박 2일</h1><p className="text-body-large text-text-secondary">맛집, 자연, 야경 선호와 여유로운 이동 방식을 반영한 추천 동선입니다.</p></section>
        <div className="flex gap-space-2 overflow-x-auto pb-space-2" role="tablist" aria-label="여행 날짜">{result.days.map((item, index) => <Chip key={item.date} onClick={() => setActiveDay(index)} selected={activeDay === index} role="tab" aria-selected={activeDay === index}>{index + 1}일차 · {item.date}</Chip>)}</div>
        <section className="space-y-space-6" aria-labelledby="itinerary-title"><div><p className="text-label font-medium text-accent">DAY {activeDay + 1}</p><h2 id="itinerary-title" className="text-section-title font-bold text-text-primary">{day.title}</h2></div><ol className="space-y-space-4">{day.items.map((item, index) => <li key={item.id} className="space-y-space-3"><article className="flex gap-space-4 rounded-lg bg-surface p-space-4"><div className="flex w-12 shrink-0 flex-col items-center text-label font-semibold text-accent"><span>{item.startTime}</span><span className="mt-space-2 h-full min-h-8 w-px bg-divider" /></div><div className="min-w-0 flex-1 space-y-space-2"><div className="flex flex-wrap items-center gap-space-2"><Badge variant="neutral">{item.category}</Badge><span className="font-mono text-caption text-text-tertiary">{item.id}</span></div><h3 className="text-heading font-semibold text-text-primary">{item.title}</h3><p className="flex flex-wrap gap-x-space-3 gap-y-space-1 text-body text-text-secondary"><span className="inline-flex items-center gap-space-1"><MapPin aria-hidden="true" size={16} />{item.location}</span><span className="inline-flex items-center gap-space-1"><Clock3 aria-hidden="true" size={16} />{item.startTime}–{item.endTime}</span></p><p className="tabular-nums text-label font-medium text-text-primary">{formatPrice(item.price)}</p><Button onClick={() => setEditingItemId(editingItemId === item.id ? null : item.id)} size="sm" variant="ghost"><PencilLine aria-hidden="true" size={16} />상품 변경</Button>{editingItemId === item.id ? <div className="space-y-space-3 rounded-md bg-surface-subtle p-space-3"><p className="text-label font-medium text-text-primary">대체 가능한 Mock 상품</p><div className="flex flex-wrap gap-space-2">{products.filter((product) => product.id !== item.id).map((product) => <Button key={product.id} onClick={() => replaceItem(item, product.id)} size="sm" variant="outline">{product.title}</Button>)}</div></div> : null}</div></article>{index < day.items.length - 1 ? <p className="ml-space-6 flex items-center gap-space-2 text-caption text-text-tertiary"><ChevronDown aria-hidden="true" size={16} />다음 일정까지 이동 약 {day.items[index + 1].travelMinutes}분</p> : null}</li>)}</ol></section>
        {revalidationMessage ? <p className="flex items-center gap-space-2 rounded-md bg-success-background p-space-3 text-label text-success-text" role="status"><ShieldCheck aria-hidden="true" size={18} />{revalidationMessage}</p> : null}
        <section className="space-y-space-4"><h2 className="text-section-title font-bold text-text-primary">검증 결과</h2><Card><ul className="space-y-space-3">{result.validation.map((item) => <ValidationStatus item={item} key={item.label} />)}</ul></Card></section>
      </div>
      <aside className="h-fit space-y-space-4 rounded-lg bg-surface p-space-6 lg:sticky lg:top-space-6"><h2 className="text-heading font-semibold text-text-primary">예약 요약</h2><dl className="space-y-space-3 text-body"><div className="flex justify-between gap-space-3"><dt className="text-text-secondary">전체 예산</dt><dd className="tabular-nums font-medium text-text-primary">{formatPrice(result.totalBudget)}</dd></div><div className="flex justify-between gap-space-3"><dt className="text-text-secondary">예약 금액</dt><dd className="tabular-nums font-medium text-text-primary">{formatPrice(result.reservationAmount)}</dd></div><div className="flex justify-between gap-space-3"><dt className="text-text-secondary">현장결제</dt><dd className="tabular-nums font-medium text-text-primary">{formatPrice(result.sitePaymentAmount)}</dd></div><div className="border-t border-divider pt-space-3 flex justify-between gap-space-3"><dt className="font-medium text-text-primary">잔여 예산</dt><dd className="tabular-nums font-semibold text-accent">{formatPrice(result.remainingBudget)}</dd></div></dl><Button className="w-full" onClick={() => router.push("/planner") } variant="outline">조건 수정</Button><Button className="w-full" disabled={isReservationBlocked} onClick={() => router.push("/checkout") } size="lg">예약 확인</Button>{isReservationBlocked ? <p className="text-caption text-danger-text">검증 실패 항목을 해결한 뒤 예약할 수 있습니다.</p> : null}</aside>
    </div>
  );
}

export { ItineraryResult };