"use client";

import { CheckCircle2, CreditCard, Info } from "lucide-react";
import { useState } from "react";
import { Button, Card } from "@/components/ui";
import { getMockItineraryResult } from "@/features/planner/mock-data";

function formatPrice(amount: number) {
  return `${amount.toLocaleString("ko-KR")}원`;
}

function CheckoutPanel() {
  const [completed, setCompleted] = useState(false);
  const result = getMockItineraryResult();
  const total = result.reservationAmount + result.sitePaymentAmount;

  if (completed) {
    return <Card className="mx-auto max-w-planner space-y-space-4 text-center"><CheckCircle2 aria-hidden="true" className="mx-auto text-success-text" size={40} /><h1 className="text-page-title font-bold text-text-primary">모의 예약이 완료됐어요</h1><p className="text-body-large text-text-secondary">실제 결제나 예약은 진행되지 않았습니다. 백엔드 API 연결 후 실제 예약 상태를 확인할 수 있습니다.</p><Button onClick={() => setCompleted(false)} variant="outline">예약 내역 다시 보기</Button></Card>;
  }

  return <div className="mx-auto max-w-planner space-y-space-8"><div className="space-y-space-3"><p className="text-label font-medium text-accent">CHECKOUT</p><h1 className="text-page-title font-bold text-text-primary">예약 확인</h1><p className="flex items-center gap-space-2 text-body text-text-secondary"><Info aria-hidden="true" size={18} />PoC 모의 예약 화면입니다. 실제 결제는 진행되지 않습니다.</p></div><Card className="space-y-space-6"><div className="flex items-center gap-space-3"><CreditCard aria-hidden="true" className="text-accent" size={24} /><h2 className="text-heading font-semibold text-text-primary">날짜별 예약 상품</h2></div>{result.days.map((day) => <section className="space-y-space-3 border-t border-divider pt-space-4 first:border-t-0 first:pt-0" key={day.date}><h3 className="text-label font-semibold text-text-primary">{day.date}</h3><ul className="space-y-space-2">{day.items.map((item) => <li className="flex items-start justify-between gap-space-4 text-body" key={item.id}><span><span className="block text-text-primary">{item.title}</span><span className="font-mono text-caption text-text-tertiary">{item.id} · 1개</span></span><span className="tabular-nums font-medium text-text-primary">{formatPrice(item.reservationAmount)}</span></li>)}</ul></section>)}</Card><Card className="space-y-space-3"><h2 className="text-heading font-semibold text-text-primary">결제 예정 금액</h2><div className="flex justify-between text-body"><span className="text-text-secondary">예약 금액</span><span className="tabular-nums text-text-primary">{formatPrice(result.reservationAmount)}</span></div><div className="flex justify-between text-body"><span className="text-text-secondary">현장결제 예상</span><span className="tabular-nums text-text-primary">{formatPrice(result.sitePaymentAmount)}</span></div><div className="flex justify-between border-t border-divider pt-space-3 text-body-large font-semibold"><span className="text-text-primary">최종 결제 예정</span><span className="tabular-nums text-accent">{formatPrice(total)}</span></div></Card><Button className="w-full" onClick={() => setCompleted(true)} size="lg">모의 예약 완료</Button></div>;
}

export { CheckoutPanel };