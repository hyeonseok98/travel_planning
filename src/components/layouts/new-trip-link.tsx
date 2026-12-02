"use client";

import { PLANNER_RESULT_STORAGE_KEY } from "@/features/planner/catalog-client";

function NewTripLink({ className }: { className?: string }) {
  function startNewTrip() {
    window.sessionStorage.removeItem(PLANNER_RESULT_STORAGE_KEY);
    window.location.assign("/planner");
  }

  return <button className={className} onClick={startNewTrip} type="button">여행 만들기</button>;
}

export { NewTripLink };
