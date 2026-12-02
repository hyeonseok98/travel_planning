import { getTravelCatalog } from '@/lib/supabase/catalog';

export async function GET(request: Request) {
  try {
    const { products, inventory } = await getTravelCatalog();
    const date = new URL(request.url).searchParams.get('date');
    return Response.json({ products, inventory: date ? inventory.filter((row) => row.availableDate === date) : inventory });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : '상품을 조회하지 못했습니다.';
    return Response.json({ error: message }, { status: 500 });
  }
}
