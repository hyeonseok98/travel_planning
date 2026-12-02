import type { ItineraryInput, ItineraryItem, LodgingStay, PlannerRequest } from '@/features/travel-planner/types';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function readString(value: unknown): string | undefined {
  return typeof value === 'string' && value.length > 0 ? value : undefined;
}

function readStringArray(value: unknown): string[] | undefined {
  return Array.isArray(value) && value.every((entry) => typeof entry === 'string') ? value : undefined;
}

function readDateTime(value: unknown): { date: string; time: string } | undefined {
  if (!isRecord(value)) return undefined;
  const date = readString(value.date);
  const time = readString(value.time);
  return date && time ? { date, time } : undefined;
}

export function parsePlannerRequest(value: unknown): PlannerRequest | undefined {
  if (!isRecord(value) || !isRecord(value.party)) return undefined;
  const arrival = readDateTime(value.arrival);
  const departure = readDateTime(value.departure);
  if (!arrival || !departure || typeof value.party.adults !== 'number' || typeof value.budget !== 'number') return undefined;
  const childAges = value.party.childAges;
  if (childAges !== undefined && (!Array.isArray(childAges) || !childAges.every((age) => typeof age === 'number'))) return undefined;
  return {
    arrival,
    departure,
    party: { adults: value.party.adults, childAges: childAges as number[] | undefined },
    budget: value.budget,
    requiredProductIds: readStringArray(value.requiredProductIds),
    requiredTags: readStringArray(value.requiredTags),
    preferredTags: readStringArray(value.preferredTags),
    avoidedTags: readStringArray(value.avoidedTags),
    preferredAreas: readStringArray(value.preferredAreas),
    naturalLanguageRequest: readString(value.naturalLanguageRequest),
  };
}

function parseItem(value: unknown): ItineraryItem | undefined {
  if (!isRecord(value)) return undefined;
  const productId = readString(value.productId);
  const date = readString(value.date);
  const startTime = readString(value.startTime);
  if (!productId || !date || !startTime || (value.quantity !== undefined && typeof value.quantity !== 'number')) return undefined;
  return { productId, date, startTime, quantity: value.quantity as number | undefined };
}

function parseLodging(value: unknown): LodgingStay | undefined {
  if (value === undefined) return undefined;
  if (!isRecord(value)) return undefined;
  const productId = readString(value.productId);
  const checkInDate = readString(value.checkInDate);
  if (!productId || !checkInDate || typeof value.nights !== 'number' || (value.rooms !== undefined && typeof value.rooms !== 'number')) return undefined;
  return { productId, checkInDate, nights: value.nights, rooms: value.rooms as number | undefined };
}

export function parseItineraryInput(value: unknown): ItineraryInput | undefined {
  if (!isRecord(value) || !Array.isArray(value.items)) return undefined;
  const request = parsePlannerRequest(value.request);
  const items = value.items.map(parseItem);
  const lodging = parseLodging(value.lodging);
  if (!request || items.some((item) => !item) || (value.lodging !== undefined && !lodging)) return undefined;
  return { request, items: items as ItineraryItem[], lodging };
}
