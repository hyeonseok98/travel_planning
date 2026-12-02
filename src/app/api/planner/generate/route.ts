import { generateItinerary } from '@/features/travel-planner/planner';
import { parsePlannerRequest } from '@/features/travel-planner/request';
import { getTravelCatalog } from '@/lib/supabase/catalog';

export async function POST(request: Request) {
  const payload: unknown = await request.json().catch(() => undefined);
  const plannerRequest = parsePlannerRequest(payload);
  if (!plannerRequest) return Response.json({ error: '요청 본문이 일정 생성 형식에 맞지 않습니다.' }, { status: 400 });
  try {
    const { products, inventory } = await getTravelCatalog();
    return Response.json(generateItinerary(plannerRequest, products, inventory));
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : '일정을 생성하지 못했습니다.';
    return Response.json({ error: message }, { status: 500 });
  }
}
