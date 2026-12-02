"use client";

import { AlertCircle, ArrowLeft, ArrowRight, LoaderCircle, Sparkles } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button, Chip, Input, RadioGroup, SelectionCard, StepProgress, Textarea } from "@/components/ui";
import type { PlannerForm } from "./types";

const initialForm: PlannerForm = {
  additionalRequest: "",
  arrivalTime: "10:00",
  budget: "",
  departureDate: "",
  departureTime: "18:00",
  diningPreference: "",
  dislikedActivities: [],
  essentialActivities: [],
  groupType: "",
  lodgingType: "",
  mandatoryActivities: [],
  memberAges: "",
  memberCount: "",
  preferredActivities: [],
  restaurantReservation: "",
  travelDate: "",
  travelPace: "",
};

const stepLabels = ["일행", "일정", "취향", "이동", "숙소·요청"];
const activities = ["맛집", "자연", "전시", "체험", "쇼핑", "야경"];

function PlannerWizard() {
  const router = useRouter();
  const [form, setForm] = useState<PlannerForm>(initialForm);
  const [step, setStep] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "failed">("idle");

  function updateField<Key extends keyof PlannerForm>(key: Key, value: PlannerForm[Key]) {
    setForm((current) => ({ ...current, [key]: value }));
    setError(null);
  }

  function toggleArrayField(key: "preferredActivities" | "mandatoryActivities" | "dislikedActivities", value: string) {
    setForm((current) => ({
      ...current,
      [key]: current[key].includes(value) ? current[key].filter((item) => item !== value) : [...current[key], value],
    }));
  }

  function loadMinjunExample() {
    setForm({
      additionalRequest: "바다가 보이는 산책 코스를 꼭 포함해 주세요.",
      arrivalTime: "10:00",
      budget: "450000",
      departureDate: "2026-12-13",
      departureTime: "18:00",
      diningPreference: "해산물과 로컬 맛집",
      dislikedActivities: ["쇼핑"],
      essentialActivities: ["맛집"],
      groupType: "친구",
      lodgingType: "호텔",
      mandatoryActivities: ["자연"],
      memberAges: "29, 30, 30",
      memberCount: "3",
      preferredActivities: ["맛집", "자연", "야경"],
      restaurantReservation: "필요",
      travelDate: "2026-12-12",
      travelPace: "여유롭게",
    });
    setError(null);
  }

  function validateCurrentStep() {
    const invalidMessage =
      step === 1 && (!form.memberCount || !form.groupType || !form.memberAges)
        ? "인원, 동행 유형, 연령을 입력해 주세요."
        : step === 2 && (!form.travelDate || !form.departureDate || !form.budget)
          ? "여행 날짜와 전체 예산을 입력해 주세요."
          : step === 3 && form.preferredActivities.length === 0
            ? "선호 활동을 하나 이상 선택해 주세요."
            : step === 4 && !form.travelPace
              ? "이동 선호도를 선택해 주세요."
              : step === 5 && (!form.lodgingType || !form.restaurantReservation)
                ? "숙소 형태와 식당 예약 여부를 선택해 주세요."
                : null;

    setError(invalidMessage);
    return invalidMessage === null;
  }

  async function submitPlanner() {
    if (!validateCurrentStep()) {
      return;
    }

    setStatus("loading");
    try {
      await new Promise((resolve) => window.setTimeout(resolve, 900));
      router.push("/planner/result?source=mock");
    } catch {
      setStatus("failed");
      setError("일정 생성 요청을 처리하지 못했습니다. 다시 시도해 주세요.");
    }
  }

  function goNext() {
    if (!validateCurrentStep()) {
      return;
    }

    if (step === stepLabels.length) {
      void submitPlanner();
      return;
    }

    setStep((current) => current + 1);
  }

  return (
    <div className="space-y-space-8">
      <div className="flex flex-wrap items-center justify-between gap-space-3">
        <p className="text-label font-medium text-accent">해온시 여행 플래너</p>
        <Button onClick={loadMinjunExample} size="sm" variant="secondary">
          민준 일행 예시 불러오기
        </Button>
      </div>
      <StepProgress currentStep={step} labels={stepLabels} totalSteps={stepLabels.length} />

      <section aria-labelledby={`planner-step-${step}`} className="space-y-space-6">
        <div className="space-y-space-2">
          <p className="text-label font-medium text-accent">STEP {step}</p>
          <h1 id={`planner-step-${step}`} className="text-page-title font-bold text-text-primary">
            {step === 1 && "누구와 함께 떠나시나요?"}
            {step === 2 && "여행 일정과 예산을 알려 주세요."}
            {step === 3 && "어떤 여행을 좋아하시나요?"}
            {step === 4 && "피하고 싶은 것과 이동 방식을 골라 주세요."}
            {step === 5 && "마지막 취향을 알려 주세요."}
          </h1>
          <p className="text-body-large text-text-secondary">입력한 조건은 다음 단계로 이동해도 유지됩니다.</p>
        </div>

        {step === 1 ? (
          <div className="space-y-space-6">
            <RadioGroup
              onChange={(event) => updateField("memberCount", event.target.value)} value={form.memberCount}
              legend="여행 인원"
              name="member-count"
              options={["1", "2", "3", "4"].map((value) => ({ label: `${value}명`, value }))}
            />
            <div className="grid gap-space-3 sm:grid-cols-3">
              {["혼자", "친구", "가족"].map((group) => (
                <SelectionCard checked={form.groupType === group} name="group-type" onChange={() => updateField("groupType", group)} title={group} value={group} key={group} />
              ))}
            </div>
            <label className="block space-y-space-2" htmlFor="member-ages">
              <span className="text-label font-medium text-text-primary">일행 연령</span>
              <Input id="member-ages" onChange={(event) => updateField("memberAges", event.target.value)} placeholder="예: 29, 30, 30" value={form.memberAges} />
            </label>
          </div>
        ) : null}

        {step === 2 ? (
          <div className="grid gap-space-6 sm:grid-cols-2">
            <label className="space-y-space-2"><span className="text-label font-medium text-text-primary">여행 시작일</span><Input onChange={(event) => updateField("travelDate", event.target.value)} type="date" value={form.travelDate} /></label>
            <label className="space-y-space-2"><span className="text-label font-medium text-text-primary">여행 종료일</span><Input onChange={(event) => updateField("departureDate", event.target.value)} type="date" value={form.departureDate} /></label>
            <label className="space-y-space-2"><span className="text-label font-medium text-text-primary">도착 시간</span><Input onChange={(event) => updateField("arrivalTime", event.target.value)} type="time" value={form.arrivalTime} /></label>
            <label className="space-y-space-2"><span className="text-label font-medium text-text-primary">출발 시간</span><Input onChange={(event) => updateField("departureTime", event.target.value)} type="time" value={form.departureTime} /></label>
            <label className="space-y-space-2 sm:col-span-2"><span className="text-label font-medium text-text-primary">전체 예산</span><Input inputMode="numeric" onChange={(event) => updateField("budget", event.target.value)} placeholder="예: 450000" value={form.budget} /></label>
          </div>
        ) : null}

        {step === 3 ? (
          <div className="space-y-space-6">
            <div className="space-y-space-3"><p className="text-label font-medium text-text-primary">선호 활동</p><div className="flex flex-wrap gap-space-2">{activities.map((activity) => <Chip key={activity} onClick={() => toggleArrayField("preferredActivities", activity)} selected={form.preferredActivities.includes(activity)}>{activity}</Chip>)}</div></div>
            <div className="space-y-space-3"><p className="text-label font-medium text-text-primary">반드시 포함할 활동</p><div className="flex flex-wrap gap-space-2">{activities.map((activity) => <Chip key={activity} onClick={() => toggleArrayField("mandatoryActivities", activity)} selected={form.mandatoryActivities.includes(activity)}>{activity}</Chip>)}</div></div>
          </div>
        ) : null}

        {step === 4 ? (
          <div className="space-y-space-6">
            <div className="space-y-space-3"><p className="text-label font-medium text-text-primary">비선호 활동</p><div className="flex flex-wrap gap-space-2">{activities.map((activity) => <Chip key={activity} onClick={() => toggleArrayField("dislikedActivities", activity)} selected={form.dislikedActivities.includes(activity)}>{activity}</Chip>)}</div></div>
            <div className="grid gap-space-3 sm:grid-cols-2">{["여유롭게", "효율적으로"].map((pace) => <SelectionCard checked={form.travelPace === pace} description={pace === "여유롭게" ? "이동과 휴식에 충분한 시간을 둡니다." : "더 많은 장소를 방문할 수 있게 동선을 구성합니다."} key={pace} name="travel-pace" onChange={() => updateField("travelPace", pace)} title={pace} value={pace} />)}</div>
          </div>
        ) : null}

        {step === 5 ? (
          <div className="space-y-space-6">
            <div className="grid gap-space-3 sm:grid-cols-2">{["호텔", "펜션", "게스트하우스", "상관없음"].map((lodging) => <SelectionCard checked={form.lodgingType === lodging} key={lodging} name="lodging" onChange={() => updateField("lodgingType", lodging)} title={lodging} value={lodging} />)}</div>
            <label className="block space-y-space-2"><span className="text-label font-medium text-text-primary">음식 취향</span><Input onChange={(event) => updateField("diningPreference", event.target.value)} placeholder="예: 해산물, 로컬 맛집" value={form.diningPreference} /></label>
            <RadioGroup onChange={(event) => updateField("restaurantReservation", event.target.value)} value={form.restaurantReservation} legend="식당 예약" name="restaurant-reservation" options={[{ label: "필요", value: "필요" }, { label: "불필요", value: "불필요" }]} />
            <label className="block space-y-space-2"><span className="text-label font-medium text-text-primary">추가 요청</span><Textarea onChange={(event) => updateField("additionalRequest", event.target.value)} placeholder="꼭 방문하고 싶은 장소나 요청을 남겨 주세요." value={form.additionalRequest} /></label>
          </div>
        ) : null}
      </section>

      {error ? <p className="flex items-center gap-space-2 text-label text-danger-text" role="alert"><AlertCircle aria-hidden="true" size={18} />{error}</p> : null}
      <div className="flex items-center justify-between gap-space-3 border-t border-divider pt-space-6">
        <Button disabled={step === 1 || status === "loading"} onClick={() => setStep((current) => current - 1)} variant="outline"><ArrowLeft aria-hidden="true" size={18} />이전</Button>
        <Button disabled={status === "loading"} onClick={goNext} size="lg">
          {status === "loading" ? <LoaderCircle aria-hidden="true" className="animate-spin" size={20} /> : step === stepLabels.length ? <Sparkles aria-hidden="true" size={20} /> : null}
          {status === "loading" ? "일정 생성 중" : step === stepLabels.length ? "AI 일정 만들기" : "다음"}
          {step < stepLabels.length && status !== "loading" ? <ArrowRight aria-hidden="true" size={18} /> : null}
        </Button>
      </div>
      {status === "failed" ? <Button onClick={() => setStatus("idle")} variant="ghost">다시 시도</Button> : null}
    </div>
  );
}

export { PlannerWizard };