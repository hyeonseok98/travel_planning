import type {
  GeneratedItinerary,
  Product,
  ProductInventory,
} from "@/features/travel-planner/types";

export type TravelCatalog = {
  inventory: ProductInventory[];
  products: Product[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isProduct(value: unknown): value is Product {
  return (
    isRecord(value) &&
    typeof value.productId === "string" &&
    typeof value.name === "string" &&
    typeof value.category === "string" &&
    typeof value.area === "string" &&
    Array.isArray(value.tags) &&
    value.tags.every((tag) => typeof tag === "string") &&
    typeof value.price === "number" &&
    typeof value.priceUnit === "string" &&
    typeof value.minAge === "number"
  );
}

function isInventory(value: unknown): value is ProductInventory {
  return (
    isRecord(value) &&
    typeof value.productId === "string" &&
    typeof value.availableDate === "string" &&
    (typeof value.stock === "number" || value.stock === null)
  );
}

export function parseTravelCatalog(value: unknown): TravelCatalog | undefined {
  if (!isRecord(value) || !Array.isArray(value.products) || !Array.isArray(value.inventory)) return undefined;
  if (!value.products.every(isProduct) || !value.inventory.every(isInventory)) return undefined;
  return { products: value.products, inventory: value.inventory };
}

export function isGeneratedItinerary(value: unknown): value is GeneratedItinerary {
  if (!isRecord(value) || !isRecord(value.input) || !isRecord(value.validation)) return false;
  return (
    Array.isArray(value.input.items) &&
    typeof value.validation.valid === "boolean" &&
    Array.isArray(value.validation.failures) &&
    Array.isArray(value.validation.costs) &&
    typeof value.validation.total === "number" &&
    typeof value.validation.budgetRemaining === "number" &&
    Array.isArray(value.unfulfilled)
  );
}

async function readError(response: Response, fallback: string): Promise<string> {
  const payload: unknown = await response.json().catch(() => undefined);
  return isRecord(payload) && typeof payload.error === "string" ? payload.error : fallback;
}

export async function fetchTravelCatalog(signal?: AbortSignal): Promise<TravelCatalog> {
  const response = await fetch("/api/products", { signal });
  if (!response.ok) throw new Error(await readError(response, "상품을 불러오지 못했습니다."));
  const catalog = parseTravelCatalog(await response.json());
  if (!catalog) throw new Error("상품 응답 형식이 올바르지 않습니다.");
  return catalog;
}

export async function requestItinerary(payload: unknown): Promise<GeneratedItinerary> {
  const response = await fetch("/api/planner/generate", {
    body: JSON.stringify(payload),
    headers: { "Content-Type": "application/json" },
    method: "POST",
  });
  if (!response.ok) throw new Error(await readError(response, "일정을 생성하지 못했습니다."));
  const result: unknown = await response.json();
  if (!isGeneratedItinerary(result)) throw new Error("일정 생성 응답 형식이 올바르지 않습니다.");
  return result;
}

export const PLANNER_RESULT_STORAGE_KEY = "tripmate:planner-result";
