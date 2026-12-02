import {
  availableStartTimes,
  canUseProductOn,
  dateRange,
  validateItinerary,
} from '@/features/travel-planner/domain';
import type {
  GeneratedItinerary,
  ItineraryInput,
  ItineraryItem,
  PlannerRequest,
  Product,
  ProductInventory,
  ValidationFailure,
} from '@/features/travel-planner/types';

function travelerCount(request: PlannerRequest): number {
  return request.party.adults + (request.party.childAges?.length ?? 0);
}

function scoreProduct(product: Product, request: PlannerRequest): number {
  const preferred = request.preferredTags ?? [];
  const avoided = request.avoidedTags ?? [];
  const preferredAreas = request.preferredAreas ?? [];
  return (
    product.rating * 10 +
    preferred.filter((tag) => product.tags.includes(tag)).length * 30 +
    preferredAreas.filter((area) => product.area === area).length * 15 -
    avoided.filter((tag) => product.tags.includes(tag)).length * 1000 -
    product.price / 10_000
  );
}

function findCandidates(
  products: Product[],
  inventory: ProductInventory[],
  request: PlannerRequest,
  tag: string,
  category: Product['category'] | undefined,
): Product[] {
  const people = travelerCount(request);
  const dates = dateRange(request.arrival.date, request.departure.date);
  return products
    .filter((product) => product.tags.includes(tag) && (!category || product.category === category))
    .filter((product) => dates.some((date) => canUseProductOn(product, date, inventory, people)))
    .sort((left, right) => scoreProduct(right, request) - scoreProduct(left, request));
}

function addFirstFeasibleItem(
  base: ItineraryInput,
  product: Product,
  products: Product[],
  inventory: ProductInventory[],
  targetDates = dateRange(base.request.arrival.date, base.request.departure.date),
): ItineraryItem | undefined {
  const people = travelerCount(base.request);
  for (const date of targetDates) {
    if (!canUseProductOn(product, date, inventory, people)) continue;
    for (const startTime of availableStartTimes(product)) {
      const candidate = { productId: product.productId, date, startTime };
      const validation = validateItinerary(
        { ...base, request: { ...base.request, requiredTags: [] }, items: [...base.items, candidate] },
        products,
        inventory,
      );
      if (validation.valid) return candidate;
    }
  }
  return undefined;
}

function lodgingNightCost(product: Product, rooms: number, travelers: number): number {
  return product.priceUnit.startsWith('1실') ? product.price * rooms : product.price * travelers;
}

function getDailyItemTarget(request: PlannerRequest): number {
  if (request.naturalLanguageRequest?.includes("일정 밀도: packed")) return 4;
  if (request.naturalLanguageRequest?.includes("일정 밀도: relaxed")) return 2;
  return 3;
}

function shouldAddRestaurants(request: PlannerRequest): boolean {
  return !request.naturalLanguageRequest?.includes("식당 예약: none");
}

function countItemsOnDate(items: ItineraryItem[], date: string): number {
  return items.filter((item) => item.date === date).length;
}

function hasShortDepartureWindow(request: PlannerRequest): boolean {
  const departureHour = Number(request.departure.time.slice(0, 2));
  return Number.isFinite(departureHour) && departureHour < 16;
}

function fillDailyActivities(
  input: ItineraryInput,
  products: Product[],
  inventory: ProductInventory[],
): void {
  const dates = dateRange(input.request.arrival.date, input.request.departure.date);
  const target = getDailyItemTarget(input.request);
  const allowRestaurants = shouldAddRestaurants(input.request);
  const candidates = products
    .filter((product) => product.category !== "숙소")
    .filter((product) => allowRestaurants || product.category !== "맛집")
    .sort((left, right) => scoreProduct(right, input.request) - scoreProduct(left, input.request));

  for (const [index, date] of dates.entries()) {
    const isArrivalDay = index === 0;
    const isShortDepartureDay = index === dates.length - 1 && hasShortDepartureWindow(input.request);
    const dailyTarget = Math.max(1, target - (isArrivalDay || isShortDepartureDay ? 1 : 0));
    for (const product of candidates) {
      if (countItemsOnDate(input.items, date) >= dailyTarget) break;
      if (input.items.some((item) => item.productId === product.productId)) continue;
      const item = addFirstFeasibleItem(input, product, products, inventory, [date]);
      if (item) input.items.push(item);
    }
  }
}

function selectLodging(
  request: PlannerRequest,
  products: Product[],
  inventory: ProductInventory[],
): ItineraryInput['lodging'] | undefined {
  const nights = Math.max(0, dateRange(request.arrival.date, request.departure.date).length - 1);
  const people = travelerCount(request);
  const lodgingTags = new Set(['호텔', '료칸', '전통가옥', '캡슐', '게스트하우스', '레지던스']);
  const requestedLodgingTags = (request.preferredTags ?? []).filter((tag) => lodgingTags.has(tag));
  const selection = products
    .filter((product) => product.category === '숙소')
    .filter((product) => requestedLodgingTags.length === 0 || requestedLodgingTags.some((tag) => product.tags.includes(tag)))
    .map((product) => ({ product, rooms: Math.ceil(people / Math.max(1, Number(/(\d+)인/.exec(product.tags.join(','))?.[1] ?? 1))) }))
    .filter(({ product, rooms }) => Array.from({ length: nights }, (_, index) => index).every((index) => canUseProductOn(product, dateRange(request.arrival.date, request.departure.date)[index], inventory, rooms)))
    .sort((left, right) => {
      const costDifference = lodgingNightCost(left.product, left.rooms, people) - lodgingNightCost(right.product, right.rooms, people);
      return costDifference === 0 ? scoreProduct(right.product, request) - scoreProduct(left.product, request) : costDifference;
    })[0];
  return selection
    ? { productId: selection.product.productId, checkInDate: request.arrival.date, nights, rooms: selection.rooms }
    : undefined;
}

export function generateItinerary(
  request: PlannerRequest,
  products: Product[],
  inventory: ProductInventory[],
): GeneratedItinerary {
  const unfulfilled: ValidationFailure[] = [];
  const input: ItineraryInput = { request, items: [], lodging: undefined };
  const requiredProductIds = request.requiredProductIds ?? [];

  for (const productId of requiredProductIds) {
    const product = products.find((candidate) => candidate.productId === productId);
    if (!product) {
      unfulfilled.push({ code: 'UNKNOWN_PRODUCT', message: '요청한 필수 상품을 찾을 수 없습니다.', productId });
      continue;
    }
    const item = addFirstFeasibleItem(input, product, products, inventory);
    if (!item) unfulfilled.push({ code: 'REQUIRED_ACTIVITY_MISSING', message: '필수 상품을 배치할 수 없습니다.', productId });
    else input.items.push(item);
  }

  for (const tag of request.requiredTags ?? []) {
    if (input.items.some((item) => products.find((product) => product.productId === item.productId)?.tags.includes(tag))) continue;
    const item = findCandidates(products, inventory, request, tag, undefined)
      .map((product) => addFirstFeasibleItem(input, product, products, inventory))
      .find((candidate): candidate is ItineraryItem => candidate !== undefined);
    if (!item) unfulfilled.push({ code: 'REQUIRED_ACTIVITY_MISSING', message: `필수 활동 '${tag}'을 배치할 수 없습니다.` });
    else input.items.push(item);
  }

  input.lodging = selectLodging(request, products, inventory);
  if (!input.lodging) unfulfilled.push({ code: 'OUT_OF_STOCK', message: '여행 기간 전체를 수용하는 숙소를 찾을 수 없습니다.' });

  fillDailyActivities(input, products, inventory);

  const validation = validateItinerary(input, products, inventory);
  return { input, validation: { ...validation, valid: validation.valid && unfulfilled.length === 0, failures: [...validation.failures, ...unfulfilled] }, unfulfilled };
}
