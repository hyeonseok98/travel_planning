import { ArrowRight, MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui";
import type { Product } from "@/features/planner/types";

function TravelProductCard({ product }: { product: Product }) {
  return (
    <article className="overflow-hidden rounded-lg bg-surface">
      <div className="relative h-48"><Image alt="해온시 여행 풍경" className="object-cover" fill sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw" src={product.imageUrl} /></div>
      <div className="space-y-space-3 p-space-4">
        <Badge variant="info">{product.category}</Badge>
        <div>
          <h3 className="text-heading font-semibold text-text-primary">{product.title}</h3>
          <p className="mt-space-1 flex items-center gap-space-1 text-body text-text-secondary"><MapPin aria-hidden="true" size={16} />{product.location}</p>
        </div>
        <div className="flex items-center justify-between gap-space-3">
          <p className="tabular-nums text-body-large font-semibold text-text-primary">{product.price.toLocaleString("ko-KR")}원</p>
          <Link className="inline-flex min-h-11 items-center gap-space-1 text-label font-medium text-accent hover:text-accent-hover" href="/planner">
            일정에 담기 <ArrowRight aria-hidden="true" size={16} />
          </Link>
        </div>
      </div>
    </article>
  );
}

export { TravelProductCard };