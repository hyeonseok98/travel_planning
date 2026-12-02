import type { ItineraryResult, Product } from "./types";

const mockProducts: Product[] = [
  { id: "HAEON-101", title: "해온 해안 산책 투어", category: "관광", location: "해온시 바다길", price: 18000, imageUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80" },
  { id: "HAEON-205", title: "해온 로컬 미식 코스", category: "식음", location: "해온시 중앙동", price: 32000, imageUrl: "https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1200&q=80" },
  { id: "HAEON-309", title: "노을빛 공방 체험", category: "체험", location: "해온시 예술마을", price: 24000, imageUrl: "https://images.unsplash.com/photo-1459908676235-d5f02a50184b?auto=format&fit=crop&w=1200&q=80" },
];

const mockItineraryResult: ItineraryResult = {
  totalBudget: 450000,
  reservationAmount: 148000,
  sitePaymentAmount: 22000,
  remainingBudget: 280000,
  days: [
    { date: "2026. 12. 12.", title: "바다와 미식을 즐기는 첫날", items: [
      { ...mockProducts[0], startTime: "10:00", endTime: "12:00", travelMinutes: 0, reservationAmount: 18000, payableOnSite: 0 },
      { ...mockProducts[1], startTime: "12:30", endTime: "14:00", travelMinutes: 20, reservationAmount: 32000, payableOnSite: 12000 },
      { ...mockProducts[2], startTime: "15:00", endTime: "17:00", travelMinutes: 25, reservationAmount: 24000, payableOnSite: 0 },
    ] },
    { date: "2026. 12. 13.", title: "느긋하게 마무리하는 둘째 날", items: [
      { ...mockProducts[1], id: "HAEON-206", title: "해온 아침 시장 투어", startTime: "10:30", endTime: "12:00", travelMinutes: 0, reservationAmount: 26000, payableOnSite: 10000 },
      { ...mockProducts[0], id: "HAEON-102", title: "해온 전망대 산책", startTime: "14:00", endTime: "15:30", travelMinutes: 30, reservationAmount: 12000, payableOnSite: 0 },
    ] },
  ],
  validation: [
    { label: "재고", detail: "선택한 일정의 Mock 재고가 있습니다.", status: "pass" },
    { label: "운영시간", detail: "모든 일정이 운영시간 안에 배치되었습니다.", status: "pass" },
    { label: "이동시간", detail: "일정 사이 이동 여유 시간을 확보했습니다.", status: "pass" },
    { label: "예산", detail: "예산 안에서 예약·현장결제 비용을 추정했습니다.", status: "warning" },
    { label: "필수 요청", detail: "필수 활동으로 선택한 미식 경험을 포함했습니다.", status: "pass" },
  ],
};

function getMockProducts(): Product[] {
  return mockProducts;
}

function getMockItineraryResult(): ItineraryResult {
  return mockItineraryResult;
}

export { getMockItineraryResult, getMockProducts };