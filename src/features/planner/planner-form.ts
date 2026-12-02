import type { PlannerRequest, Product } from "@/features/travel-planner/types";

type GroupType = "solo" | "friends" | "couple" | "family" | "";
type Pace = "relaxed" | "balanced" | "packed" | "";
type Mobility = "minimum" | "balanced" | "experience" | "";
type RestaurantReservation = "all" | "dinner" | "none" | "";

type RequiredProductSelection = {
  allowAlternative: boolean;
  productId: string;
};

export type PlannerForm = {
  additionalRequest: string;
  adults: number;
  arrivalDate: string;
  arrivalTime: string;
  avoidedActivityIds: string[];
  budget: string;
  childAges: number[];
  departureDate: string;
  departureTime: string;
  foodTags: string[];
  groupType: GroupType;
  lodgingType: string;
  mobility: Mobility;
  pace: Pace;
  preferredActivityIds: string[];
  requiredActivityIds: string[];
  requiredProducts: RequiredProductSelection[];
  restaurantReservation: RestaurantReservation;
  roomCount: number;
  roomType: string;
};

export const ACTIVITY_OPTIONS = [
  { id: "sports", label: "축구·스포츠", tags: ["축구", "스포츠", "경기관람"] },
  { id: "activity", label: "액티비티", tags: ["액티비티", "자전거", "하이킹"] },
  { id: "food", label: "맛집·미식", tags: ["음식", "현지식", "해산물", "고기"] },
  { id: "nature", label: "자연·풍경", tags: ["바다", "풍경", "전망", "일출"] },
  { id: "history", label: "역사·유적", tags: ["역사", "유적", "전통"] },
  { id: "museum", label: "박물관·전시", tags: ["박물관", "전시", "미술"] },
  { id: "rest", label: "온천·휴식", tags: ["온천", "휴식"] },
  { id: "craft", label: "공방·문화 체험", tags: ["공방", "체험"] },
  { id: "night", label: "야경·사진", tags: ["야경", "사진"] },
] as const;

export const FOOD_TAG_OPTIONS = ["해산물", "현지식", "고기", "채식", "국수", "만두", "양식", "버거", "치킨"] as const;

export const LODGING_OPTIONS = [
  { label: "호텔", value: "호텔", tags: ["호텔"] },
  { label: "료칸·온천", value: "료칸", tags: ["료칸", "온천"] },
  { label: "전통가옥", value: "전통가옥", tags: ["전통가옥"] },
  { label: "캡슐호텔", value: "캡슐", tags: ["캡슐"] },
  { label: "게스트하우스", value: "게스트하우스", tags: ["게스트하우스"] },
  { label: "레지던스", value: "레지던스", tags: ["레지던스"] },
  { label: "상관없음", value: "any", tags: [] },
] as const;

export const initialPlannerForm: PlannerForm = {
  additionalRequest: "",
  adults: 2,
  arrivalDate: "",
  arrivalTime: "10:00",
  avoidedActivityIds: [],
  budget: "",
  childAges: [],
  departureDate: "",
  departureTime: "18:00",
  foodTags: [],
  groupType: "",
  lodgingType: "",
  mobility: "",
  pace: "",
  preferredActivityIds: [],
  requiredActivityIds: [],
  requiredProducts: [],
  restaurantReservation: "",
  roomCount: 1,
  roomType: "",
};

function getActivityTags(ids: string[]): string[] {
  return ACTIVITY_OPTIONS.filter((option) => ids.includes(option.id)).flatMap((option) => option.tags);
}

function getPurposeTag(product: Product): string | undefined {
  if (product.tags.includes("경기관람")) return "경기관람";
  return ACTIVITY_OPTIONS.flatMap((option) => option.tags).find((tag) => product.tags.includes(tag));
}

export function buildPlannerRequest(form: PlannerForm, products: Product[]): PlannerRequest {
  const productsById = new Map(products.map((product) => [product.productId, product]));
  const exactProductIds = form.requiredProducts
    .filter((selection) => !selection.allowAlternative)
    .map((selection) => selection.productId);
  const alternativeTags = form.requiredProducts
    .filter((selection) => selection.allowAlternative)
    .map((selection) => productsById.get(selection.productId))
    .flatMap((product) => (product ? [getPurposeTag(product)] : []))
    .filter((tag): tag is string => tag !== undefined);
  const lodgingTags = LODGING_OPTIONS.find((option) => option.value === form.lodgingType)?.tags ?? [];
  const preferenceTags = [...getActivityTags(form.preferredActivityIds), ...form.foodTags, ...lodgingTags];
  const requestNotes = [
    form.additionalRequest,
    form.pace ? `일정 밀도: ${form.pace}` : "",
    form.mobility ? `이동 선호: ${form.mobility}` : "",
    form.restaurantReservation ? `식당 예약: ${form.restaurantReservation}` : "",
    form.roomType ? `객실 유형: ${form.roomType}` : "",
    `희망 객실 수: ${form.roomCount}`,
  ].filter(Boolean);

  return {
    arrival: { date: form.arrivalDate, time: form.arrivalTime },
    departure: { date: form.departureDate, time: form.departureTime },
    party: { adults: form.adults, childAges: form.childAges.length > 0 ? form.childAges : undefined },
    budget: Number(form.budget),
    requiredProductIds: exactProductIds.length > 0 ? exactProductIds : undefined,
    requiredTags: [...getActivityTags(form.requiredActivityIds), ...alternativeTags],
    preferredTags: [...new Set(preferenceTags)],
    avoidedTags: getActivityTags(form.avoidedActivityIds),
    naturalLanguageRequest: requestNotes.join("\n"),
  };
}

export function getAvailableLodgingOptions(products: Product[]) {
  const lodgingTags = new Set(products.filter((product) => product.category === "숙소").flatMap((product) => product.tags));
  return LODGING_OPTIONS.filter((option) => option.value === "any" || option.tags.some((tag) => lodgingTags.has(tag)));
}

export function getAvailableFoodTags(products: Product[]): string[] {
  const restaurantTags = new Set(products.filter((product) => product.category === "맛집").flatMap((product) => product.tags));
  return FOOD_TAG_OPTIONS.filter((tag) => restaurantTags.has(tag));
}
