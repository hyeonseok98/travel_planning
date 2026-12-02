export type ProductCategory = '투어' | '티켓' | '숙소' | '맛집';

export interface Product {
  productId: string;
  name: string;
  category: ProductCategory;
  area: string;
  tags: string[];
  price: number;
  priceUnit: string;
  durationMin: number;
  startTimes: string;
  openDays: string;
  closedDates: string[];
  minAge: number;
  rating: number;
  reviewCount: number;
  supplier: string;
  feeNote: string;
  description: string;
}

export interface ProductInventory {
  productId: string;
  availableDate: string;
  stock: number | null;
}

export interface PlannerRequest {
  arrival: { date: string; time: string };
  departure: { date: string; time: string };
  party: { adults: number; childAges?: number[] };
  budget: number;
  requiredProductIds?: string[];
  requiredTags?: string[];
  preferredTags?: string[];
  avoidedTags?: string[];
  preferredAreas?: string[];
  naturalLanguageRequest?: string;
}

export interface ItineraryItem {
  productId: string;
  date: string;
  startTime: string;
  quantity?: number;
}

export interface LodgingStay {
  productId: string;
  checkInDate: string;
  nights: number;
  rooms?: number;
}

export interface ItineraryInput {
  request: PlannerRequest;
  items: ItineraryItem[];
  lodging?: LodgingStay;
}

export type ValidationCode =
  | 'UNKNOWN_PRODUCT'
  | 'INVALID_INPUT'
  | 'OUT_OF_STOCK'
  | 'CLOSED_DATE'
  | 'CLOSED_DAY'
  | 'INVALID_START_TIME'
  | 'AGE_RESTRICTION'
  | 'INSUFFICIENT_LODGING_CAPACITY'
  | 'SCHEDULE_CONFLICT'
  | 'TRAVEL_TIME'
  | 'TRANSPORT_UNAVAILABLE'
  | 'ARRIVAL_CONFLICT'
  | 'DEPARTURE_CONFLICT'
  | 'BUDGET_EXCEEDED'
  | 'REQUIRED_ACTIVITY_MISSING';

export interface ValidationFailure {
  code: ValidationCode;
  message: string;
  productId?: string;
  date?: string;
}

export interface CostLine {
  productId: string;
  amount: number;
  additionalFee: number;
}

export interface ValidationResult {
  valid: boolean;
  failures: ValidationFailure[];
  costs: CostLine[];
  total: number;
  budgetRemaining: number;
}

export interface GeneratedItinerary {
  input: ItineraryInput;
  validation: ValidationResult;
  unfulfilled: ValidationFailure[];
}
