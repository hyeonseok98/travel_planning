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
): ItineraryItem | undefined {
  const dates = dateRange(base.request.arrival.date, base.request.departure.date);
  const people = travelerCount(base.request);
  for (const date of dates) {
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

function selectLodging(
  request: PlannerRequest,
  products: Product[],
  inventory: ProductInventory[],
): ItineraryInput['lodging'] | undefined {
  const nights = Math.max(0, dateRange(request.arrival.date, request.departure.date).length - 1);
  const people = travelerCount(request);
  const selection = products
    .filter((product) => product.category === '숙소')
    .map((product) => ({ product, rooms: Math.ceil(people / Math.max(1, Number(/(\d+)인/.exec(product.tags.join(','))?.[1] ?? 1))) }))
    .filter(({ product, rooms }) => Array.from({ length: nights }, (_, index) => index).every((index) => canUseProductOn(product, dateRange(request.arrival.date, request.departure.date)[index], inventory, rooms)))
    .sort((left, right) => left.product.price * left.rooms - right.product.price * right.rooms)[0];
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

  const restaurant = products
    .filter((product) => product.category === '맛집')
    .sort((left, right) => scoreProduct(right, request) - scoreProduct(left, request))[0];
  if (restaurant) {
    const meal = addFirstFeasibleItem(input, restaurant, products, inventory);
    if (meal) input.items.push(meal);
  }

  const validation = validateItinerary(input, products, inventory);
  return { input, validation: { ...validation, valid: validation.valid && unfulfilled.length === 0, failures: [...validation.failures, ...unfulfilled] }, unfulfilled };
}
