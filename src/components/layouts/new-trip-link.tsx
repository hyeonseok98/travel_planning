"use client";

import { useRouter } from "next/navigation";
import { PLANNER_RESULT_STORAGE_KEY } from "@/features/planner/catalog-client";

function NewTripLink({ className }: { className?: string }) {
  const router = useRouter();

  function startNewTrip() {
    window.sessionStorage.removeItem(PLANNER_RESULT_STORAGE_KEY);
    router.push(`/planner?reset=${window.crypto.randomUUID()}`);
  }

  return <button className={className} onClick={startNewTrip} type="button">여행 만들기</button>;
}

export { NewTripLink };
