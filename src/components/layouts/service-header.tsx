import { MapPin } from "lucide-react";
import Link from "next/link";
import { PageContainer } from "@/components/layouts/page-container";
import { NewTripLink } from "@/components/layouts/new-trip-link";

function ServiceHeader() {
  return (
    <header className="border-b border-divider bg-surface">
      <PageContainer>
        <div className="flex h-14 items-center justify-between sm:h-[4.5rem]">
          <Link className="text-heading font-bold tracking-tight text-text-primary" href="/">
            tripmate
          </Link>
          <nav aria-label="주요 메뉴" className="flex items-center gap-space-4 text-label font-medium text-text-secondary">
            <NewTripLink className="hidden hover:text-accent sm:inline" />
            <Link className="inline-flex min-h-11 items-center gap-space-1 text-accent hover:text-accent-hover" href="/planner">
              <MapPin aria-hidden="true" size={16} />
              플래너
            </Link>
          </nav>
        </div>
      </PageContainer>
    </header>
  );
}

export { ServiceHeader };
