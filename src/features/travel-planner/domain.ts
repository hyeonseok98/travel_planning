import type {
  CostLine,
  ItineraryInput,
  ItineraryItem,
  LodgingStay,
  Product,
  ProductInventory,
  ValidationFailure,
  ValidationResult,
} from '@/features/travel-planner/types';

const AREA_TRAVEL_MINUTES: Record<string, Record<string, number>> = {
  구시가: { 구시가: 0, 항구: 15, 신도심: 25, 스타디움지구: 40, 온천마을: 90 },
  항구: { 구시가: 15, 항구: 0, 신도심: 20, 스타디움지구: 35, 온천마을: 80 },
  신도심: { 구시가: 25, 항구: 20, 신도심: 0, 스타디움지구: 25, 온천마을: 70 },
  스타디움지구: { 구시가: 40, 항구: 35, 신도심: 25, 스타디움지구: 0, 온천마을: 100 },
  온천마을: { 구시가: 90, 항구: 80, 신도심: 70, 스타디움지구: 100, 온천마을: 0 },
};

const ALWAYS_OPEN_HOURS: Record<string, { opens: number; closes: number }> = {
  'TK-107': { opens: 600, closes: 1080 },
  'TK-112': { opens: 600, closes: 1080 },
  'TK-119': { opens: 600, closes: 1080 },
  'TK-132': { opens: 600, closes: 1200 },
  'TK-134': { opens: 600, closes: 1260 },
  'TK-138': { opens: 600, closes: 1140 },
  'TK-141': { opens: 600, closes: 1320 },
  'TK-143': { opens: 540, closes: 1020 },
  'TK-147': { opens: 600, closes: 1080 },
};

const KOREAN_DAYS = ['일', '월', '화', '수', '목', '금', '토'] as const;

function minuteOfDay(value: string): number | null {
  const match = /^(\d{2}):(\d{2})$/.exec(value);
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  return hours < 24 && minutes < 60 ? hours * 60 + minutes : null;
}

function isoDateOffset(date: string, days: number): string {
  const value = new Date(`${date}T00:00:00Z`);
  value.setUTCDate(value.getUTCDate() + days);
  return value.toISOString().slice(0, 10);
}

function daysBetween(start: string, end: string): number {
  return Math.round(
    (Date.parse(`${end}T00:00:00Z`) - Date.parse(`${start}T00:00:00Z`)) / 86_400_000,
  );
}

function weekday(date: string): string {
  return KOREAN_DAYS[new Date(`${date}T00:00:00Z`).getUTCDay()];
}

function totalTravelers(input: ItineraryInput): number {
  return input.request.party.adults + (input.request.party.childAges?.length ?? 0);
}

function capacity(product: Product): number {
  const match = product.tags.join(',').match(/(\d+)인/);
  if (match) return Number(match[1]);
  return product.priceUnit.startsWith('1인') ? 1 : 1;
}

function stockFor(inventory: ProductInventory[], productId: string, date: string): number | null | undefined {
  return inventory.find((row) => row.productId === productId && row.availableDate === date)?.stock;
}

function startWindow(product: Product, startTime: string): { start: number; end: number } | null {
  const start = minuteOfDay(startTime);
  if (start === null) return null;

  if (product.startTimes === '상시') {
    if (product.productId === 'TK-109' || product.productId === 'TK-124') {
      return { start, end: start + product.durationMin };
    }
    const hours = ALWAYS_OPEN_HOURS[product.productId];
    if (!hours || start < hours.opens || start + product.durationMin > hours.closes) return null;
    return { start, end: start + product.durationMin };
  }

  if (product.startTimes.includes('~')) {
    const [from, to] = product.startTimes.split('~');
    const opens = minuteOfDay(from);
    const closes = minuteOfDay(to);
    if (opens === null || closes === null || start < opens || start + product.durationMin > closes) return null;
    return { start, end: start + product.durationMin };
  }

  const sessions = product.startTimes.split(';');
  if (!sessions.includes(startTime)) return null;
  return { start, end: start + product.durationMin };
}

function isOpen(product: Product, date: string): boolean {
  const dateOnly = /^(\d{2})\/(\d{2})만$/.exec(product.openDays);
  if (dateOnly) {
    return date.slice(5) === `${dateOnly[1]}-${dateOnly[2]}` && !product.closedDates.includes(date);
  }
  return product.openDays.includes(weekday(date)) && !product.closedDates.includes(date);
}

function travelMinutes(from: string, to: string): number | null {
  return AREA_TRAVEL_MINUTES[from]?.[to] ?? null;
}

function isCityArea(area: string): boolean {
  return area !== '온천마을';
}

function transportFailure(from: string, to: string, departureMinute: number): string | null {
  if (from === to) return null;
  if (from === '온천마을' || to === '온천마을') {
    if (from === '신도심' && to === '온천마을' && departureMinute < 450) return '온천마을 버스 첫차(07:30) 이전에는 이동할 수 없습니다.';
    if (from === '온천마을' && departureMinute > 1140) return '온천마을 출발 버스 막차(19:00) 이후에는 이동할 수 없습니다.';
    return null;
  }
  if (isCityArea(from) && isCityArea(to) && (departureMinute < 360 || departureMinute > 1440)) {
    return '시내 트램 운영시간(06:00~24:00) 밖입니다.';
  }
  return null;
}

function requiredTagsMissing(input: ItineraryInput, products: Map<string, Product>): ValidationFailure[] {
  const required = input.request.requiredTags ?? [];
  return required.flatMap((tag) => {
    const present = input.items.some((item) => products.get(item.productId)?.tags.includes(tag));
    return present
      ? []
      : [{ code: 'REQUIRED_ACTIVITY_MISSING' as const, message: `필수 활동 태그 '${tag}'가 일정에 없습니다.` }];
  });
}

export function calculateCost(product: Product, quantity: number, travelers: number): CostLine {
  const units = product.priceUnit.startsWith('1실') ? quantity : travelers * quantity;
  const amount = product.price * units;
  const feeNote = product.feeNote.replaceAll(',', '');
  let additionalFee = 0;
  const percent = /서비스 차지\s*(\d+)%/.exec(feeNote);
  if (percent) additionalFee += Math.round((amount * Number(percent[1])) / 100);
  const personFee = /1인[^\d]*(\d+)원/.exec(feeNote);
  if (personFee) additionalFee += Number(personFee[1]) * travelers * quantity;
  const roomFee = /1실[^\d]*(\d+)원/.exec(feeNote);
  if (roomFee) additionalFee += Number(roomFee[1]) * quantity;
  return { productId: product.productId, amount, additionalFee };
}

function validateLodging(
  stay: LodgingStay | undefined,
  input: ItineraryInput,
  products: Map<string, Product>,
  inventory: ProductInventory[],
  failures: ValidationFailure[],
  costs: CostLine[],
): string | null {
  if (!stay) return null;
  const product = products.get(stay.productId);
  if (!product || product.category !== '숙소') {
    failures.push({ code: 'UNKNOWN_PRODUCT', message: '유효한 숙소 상품이 아닙니다.', productId: stay.productId });
    return null;
  }
  const travelers = totalTravelers(input);
  const rooms = stay.rooms ?? Math.ceil(travelers / capacity(product));
  if (rooms * capacity(product) < travelers) {
    failures.push({ code: 'INSUFFICIENT_LODGING_CAPACITY', message: '숙소 객실 수가 전체 인원을 수용하지 못합니다.', productId: product.productId });
  }
  for (let index = 0; index < stay.nights; index += 1) {
    const date = isoDateOffset(stay.checkInDate, index);
    const stock = stockFor(inventory, product.productId, date);
    if (!isOpen(product, date)) failures.push({ code: 'CLOSED_DAY', message: '숙소 운영일이 아닙니다.', productId: product.productId, date });
    if (stock === undefined || stock === null || stock === 0 || stock < rooms) {
      failures.push({ code: 'OUT_OF_STOCK', message: '숙소 연박 재고가 부족합니다.', productId: product.productId, date });
    }
    const quantity = product.priceUnit.startsWith('1실') ? rooms : 1;
    costs.push(calculateCost(product, quantity, travelers));
  }
  return product.area;
}

export function validateItinerary(
  input: ItineraryInput,
  productsList: Product[],
  inventory: ProductInventory[],
): ValidationResult {
  const products = new Map(productsList.map((product) => [product.productId, product]));
  const failures: ValidationFailure[] = [];
  const costs: CostLine[] = [];
  const travelers = totalTravelers(input);
  if (travelers < 1 || input.request.budget < 0 || daysBetween(input.request.arrival.date, input.request.departure.date) < 0) {
    return { valid: false, failures: [{ code: 'INVALID_INPUT', message: '여행 인원, 예산 또는 날짜 범위가 올바르지 않습니다.' }], costs, total: 0, budgetRemaining: input.request.budget };
  }

  const lodgingArea = validateLodging(input.lodging, input, products, inventory, failures, costs);
  const sorted = [...input.items].sort((left, right) => `${left.date} ${left.startTime}`.localeCompare(`${right.date} ${right.startTime}`));
  const byDate = new Map<string, Array<{ item: ItineraryItem; product: Product; start: number; end: number }>>();

  for (const item of sorted) {
    const product = products.get(item.productId);
    if (!product) {
      failures.push({ code: 'UNKNOWN_PRODUCT', message: '존재하지 않는 상품입니다.', productId: item.productId, date: item.date });
      continue;
    }
    const quantity = item.quantity ?? 1;
    if (quantity < 1 || !Number.isInteger(quantity)) {
      failures.push({ code: 'INVALID_INPUT', message: '수량은 1 이상의 정수여야 합니다.', productId: product.productId, date: item.date });
      continue;
    }
    if (!isOpen(product, item.date)) {
      failures.push({ code: product.closedDates.includes(item.date) ? 'CLOSED_DATE' : 'CLOSED_DAY', message: '상품 운영일 또는 휴무일 조건을 만족하지 않습니다.', productId: product.productId, date: item.date });
    }
    const stock = stockFor(inventory, product.productId, item.date);
    const needed = product.priceUnit.startsWith('1실') ? quantity : travelers * quantity;
    if (stock === undefined || stock === null || stock === 0 || stock < needed) {
      failures.push({ code: 'OUT_OF_STOCK', message: '날짜별 재고가 부족합니다.', productId: product.productId, date: item.date });
    }
    if ((input.request.party.childAges ?? []).some((age) => age < product.minAge)) {
      failures.push({ code: 'AGE_RESTRICTION', message: '최소 연령 조건을 만족하지 않습니다.', productId: product.productId, date: item.date });
    }
    const window = startWindow(product, item.startTime);
    if (!window) {
      failures.push({ code: 'INVALID_START_TIME', message: '상품의 운영시간 또는 회차를 만족하지 않습니다.', productId: product.productId, date: item.date });
      continue;
    }
    const entries = byDate.get(item.date) ?? [];
    entries.push({ item, product, ...window });
    byDate.set(item.date, entries);
    costs.push(calculateCost(product, quantity, travelers));
  }

  for (const [date, entries] of byDate) {
    entries.sort((left, right) => left.start - right.start);
    let previousArea = date === input.request.arrival.date ? '공항' : lodgingArea;
    let previousEnd = date === input.request.arrival.date ? minuteOfDay(input.request.arrival.time) ?? 0 : 540;
    if (previousArea === '공항') {
      previousArea = '신도심';
      previousEnd += 30;
    }
    for (const entry of entries) {
      if (!previousArea) previousArea = entry.product.area;
      const movement = travelMinutes(previousArea, entry.product.area);
      if (movement !== null && previousEnd + movement > entry.start) {
        failures.push({ code: previousArea === entry.product.area ? 'SCHEDULE_CONFLICT' : 'TRAVEL_TIME', message: '이전 일정 종료와 이동 시간을 고려하면 다음 일정 시작에 도착할 수 없습니다.', productId: entry.product.productId, date });
      }
      const transport = movement === null ? null : transportFailure(previousArea, entry.product.area, previousEnd);
      if (transport) failures.push({ code: 'TRANSPORT_UNAVAILABLE', message: transport, productId: entry.product.productId, date });
      previousArea = entry.product.area;
      previousEnd = Math.max(previousEnd, entry.end);
    }
    if (date === input.request.departure.date) {
      const departure = minuteOfDay(input.request.departure.time) ?? 0;
      const movement = previousArea ? travelMinutes(previousArea, '신도심') : 0;
      const airportReadyAt = previousEnd + (movement ?? 0) + 30;
      if (airportReadyAt > departure) {
        failures.push({ code: 'DEPARTURE_CONFLICT', message: '마지막 일정과 공항 이동(신도심 30분)을 고려하면 출발편에 맞출 수 없습니다.', date });
      }
    }
  }

  failures.push(...requiredTagsMissing(input, products));
  const total = costs.reduce((sum, line) => sum + line.amount + line.additionalFee, 0);
  if (total > input.request.budget) {
    failures.push({ code: 'BUDGET_EXCEEDED', message: `총액 ${total.toLocaleString('ko-KR')}원이 예산을 초과합니다.` });
  }
  return { valid: failures.length === 0, failures, costs, total, budgetRemaining: input.request.budget - total };
}

export function canUseProductOn(product: Product, date: string, inventory: ProductInventory[], people: number): boolean {
  const stock = stockFor(inventory, product.productId, date);
  return isOpen(product, date) && stock !== undefined && stock !== null && stock >= people;
}

export function availableStartTimes(product: Product): string[] {
  if (product.startTimes.includes(';')) return product.startTimes.split(';');
  if (product.startTimes === '상시') return ['10:00', '12:00', '14:00', '16:00', '18:00'];
  if (product.startTimes.includes('~')) return [product.startTimes.split('~')[0]];
  return [product.startTimes];
}

export function dateRange(start: string, end: string): string[] {
  const count = daysBetween(start, end);
  return Array.from({ length: count + 1 }, (_, index) => isoDateOffset(start, index));
}
