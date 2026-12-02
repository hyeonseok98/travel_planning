import type { Product, ProductCategory, ProductInventory } from '@/features/travel-planner/types';

interface SupabaseProductRow {
  product_id: string;
  name: string;
  category: string;
  area: string;
  tags: string[];
  price: number;
  price_unit: string;
  duration_min: number;
  start_times: string;
  open_days: string;
  closed_dates: string[];
  min_age: number;
  rating: number;
  review_count: number;
  supplier: string;
  fee_note: string;
  description: string;
}

interface SupabaseInventoryRow {
  product_id: string;
  available_date: string;
  stock: number | null;
}

const CATEGORIES: ProductCategory[] = ['투어', '티켓', '숙소', '맛집'];

function readConfiguration(): { url: string; key: string } {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error('Supabase 공개 조회 설정이 없습니다.');
  return { url: url.replace(/\/$/, ''), key };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((entry) => typeof entry === 'string');
}

function isProductRow(value: unknown): value is SupabaseProductRow {
  if (!isRecord(value)) return false;
  return (
    typeof value.product_id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.category === 'string' &&
    typeof value.area === 'string' &&
    isStringArray(value.tags) &&
    typeof value.price === 'number' &&
    typeof value.price_unit === 'string' &&
    typeof value.duration_min === 'number' &&
    typeof value.start_times === 'string' &&
    typeof value.open_days === 'string' &&
    isStringArray(value.closed_dates) &&
    typeof value.min_age === 'number' &&
    typeof value.rating === 'number' &&
    typeof value.review_count === 'number' &&
    typeof value.supplier === 'string' &&
    typeof value.fee_note === 'string' &&
    typeof value.description === 'string'
  );
}

function isInventoryRow(value: unknown): value is SupabaseInventoryRow {
  return (
    isRecord(value) &&
    typeof value.product_id === 'string' &&
    typeof value.available_date === 'string' &&
    (typeof value.stock === 'number' || value.stock === null)
  );
}

async function readRows<T>(path: string, guard: (value: unknown) => value is T): Promise<T[]> {
  const { url, key } = readConfiguration();
  const response = await fetch(`${url}/rest/v1/${path}`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
    cache: 'no-store',
  });
  if (!response.ok) throw new Error(`Supabase 상품 조회에 실패했습니다 (${response.status}).`);
  const payload: unknown = await response.json();
  if (!Array.isArray(payload) || !payload.every(guard)) throw new Error('Supabase 응답 형식이 올바르지 않습니다.');
  return payload;
}

export async function getTravelCatalog(): Promise<{ products: Product[]; inventory: ProductInventory[] }> {
  const [rows, inventoryRows] = await Promise.all([
    readRows('products?select=*&order=product_id.asc', isProductRow),
    readRows('product_inventory?select=*&order=available_date.asc,product_id.asc', isInventoryRow),
  ]);
  const products = rows.map((row) => {
    if (!CATEGORIES.includes(row.category as ProductCategory)) throw new Error('알 수 없는 상품 카테고리입니다.');
    return {
      productId: row.product_id,
      name: row.name,
      category: row.category as ProductCategory,
      area: row.area,
      tags: row.tags,
      price: row.price,
      priceUnit: row.price_unit,
      durationMin: row.duration_min,
      startTimes: row.start_times,
      openDays: row.open_days,
      closedDates: row.closed_dates,
      minAge: row.min_age,
      rating: row.rating,
      reviewCount: row.review_count,
      supplier: row.supplier,
      feeNote: row.fee_note,
      description: row.description,
    };
  });
  const inventory = inventoryRows.map((row) => ({ productId: row.product_id, availableDate: row.available_date, stock: row.stock }));
  return { products, inventory };
}
