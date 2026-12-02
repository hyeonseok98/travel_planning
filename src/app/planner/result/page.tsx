import { PageContainer, ServiceHeader } from "@/components/layouts";
import { ItineraryResult } from "@/features/planner/itinerary-result";

export default function PlannerResultPage() {
  return <main className="min-h-dvh bg-page-background"><ServiceHeader /><PageContainer className="py-space-12 sm:py-space-16"><ItineraryResult /></PageContainer></main>;
}