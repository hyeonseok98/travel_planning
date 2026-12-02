"use client";

import { PLANNER_RESULT_STORAGE_KEY } from "@/features/planner/catalog-client";

function NewTripLink({ className }: { className?: string }) {
  function startNewTrip() {
    window.sessionStorage.removeItem(PLANNER_RESULT_STORAGE_KEY);
  }

  return <a className={className} href="/planner" onClick={startNewTrip}>여행 만들기</a>;
}

export { NewTripLink };
