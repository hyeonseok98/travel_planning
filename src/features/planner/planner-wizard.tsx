"use client";

import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Baby,
  CalendarDays,
  Heart,
  LoaderCircle,
  MapPin,
  Search,
  Sparkles,
  User,
  Users,
  WalletCards,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Button, Chip, Input, SelectionCard, StepProgress, Textarea } from "@/components/ui";
import type { Product, ProductInventory } from "@/features/travel-planner/types";
import { fetchTravelCatalog, PLANNER_RESULT_STORAGE_KEY, requestItinerary } from "./catalog-client";
import {
  ACTIVITY_OPTIONS,
  buildPlannerRequest,
  getAvailableFoodTags,
  getAvailableLodgingOptions,
  initialPlannerForm,
  type PlannerForm,
} from "./planner-form";
import { QuantityStepper } from "./quantity-stepper";

const stepLabels = ["일행", "일정·예산", "여행 취향", "스타일·식사", "숙소·요청"];
const stepTitles = [
  "누구와 함께 떠나시나요?",
  "언제, 얼마의 예산으로 여행하나요?",
  "좋아하는 경험을 골라 주세요.",
  "원하는 여행 리듬을 알려 주세요.",
  "숙소와 마지막 요청을 확인해 주세요.",
];
const stepDescriptions = [
  "일행에 맞는 객실과 체험 상품을 찾아드려요.",
  "여행 날짜에 실제로 이용할 수 있는 상품을 확인할게요.",
  "좋아하는 활동을 중심으로 일정을 구성해 드려요.",
  "이동량과 식사 방식을 일정 요청에 함께 반영해요.",
  "여행 조건을 마지막으로 확인하고 일정을 만들어요.",
];

type CatalogStatus = "loading" | "ready" | "empty" | "error";
type SubmitStatus = "idle" | "loading" | "failed";
type FieldErrors = Partial<Record<"party" | "dates" | "budget" | "preference" | "style" | "lodging", string>>;

function formatWon(value: number): string {
  return `${value.toLocaleString("ko-KR")}원`;
}

function getDaysBetween(start: string, end: string): number {
  if (!start || !end) return 0;
  return Math.max(0, Math.round((Date.parse(`${end}T00:00:00Z`) - Date.parse(`${start}T00:00:00Z`)) / 86_400_000));
}

function getDatesBetween(start: string, end: string): string[] {
  if (!start || !end || start > end) return [];
  return Array.from({ length: getDaysBetween(start, end) + 1 }, (_, index) => {
    const date = new Date(`${start}T00:00:00Z`);
    date.setUTCDate(date.getUTCDate() + index);
    return date.toISOString().slice(0, 10);
  });
}

function getInventoryLabel(product: Product, inventory: ProductInventory[], dates: string[]) {
  const rows = inventory.filter((row) => row.productId === product.productId && dates.includes(row.availableDate));
  const positiveStocks = rows.flatMap((row) => typeof row.stock === "number" && row.stock > 0 ? [row.stock] : []);
  if (positiveStocks.length > 0) return { disabled: false, label: `재고 ${Math.min(...positiveStocks)}개 이상` };
  if (rows.some((row) => row.stock === null)) return { disabled: true, label: "재고 별도 확인 필요" };
  return { disabled: true, label: rows.length === 0 ? "선택 날짜 재고 없음" : "매진" };
}

function SummaryContent({ form }: { form: PlannerForm }) {
  const travelers = form.adults + form.childAges.length;
  const groupLabel = { solo: "혼자", friends: "친구", couple: "연인", family: "가족", "": "미선택" }[form.groupType];
  return (
    <dl className="space-y-space-4 text-label">
      <div className="flex justify-between gap-space-3"><dt className="text-text-tertiary">일행</dt><dd className="text-right font-medium">{groupLabel} · {travelers}명</dd></div>
      <div className="flex justify-between gap-space-3"><dt className="text-text-tertiary">일정</dt><dd className="text-right font-medium">{form.arrivalDate && form.departureDate ? `${form.arrivalDate.slice(5)} ~ ${form.departureDate.slice(5)} · ${getDaysBetween(form.arrivalDate, form.departureDate)}박` : "미선택"}</dd></div>
      <div className="flex justify-between gap-space-3"><dt className="text-text-tertiary">예산</dt><dd className="text-right font-medium">{form.budget ? formatWon(Number(form.budget)) : "미입력"}</dd></div>
      <div className="flex justify-between gap-space-3"><dt className="text-text-tertiary">필수 상품</dt><dd className="text-right font-medium">{form.requiredProducts.length}개</dd></div>
      <div className="flex justify-between gap-space-3"><dt className="text-text-tertiary">숙소</dt><dd className="text-right font-medium">{form.lodgingType || "미선택"}</dd></div>
    </dl>
  );
}

function PlannerWizard() {
  const router = useRouter();
  const [form, setForm] = useState<PlannerForm>(initialPlannerForm);
  const [step, setStep] = useState(1);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [catalogStatus, setCatalogStatus] = useState<CatalogStatus>("loading");
  const [catalogError, setCatalogError] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [inventory, setInventory] = useState<ProductInventory[]>([]);
  const [productSearch, setProductSearch] = useState("");
  const [submitStatus, setSubmitStatus] = useState<SubmitStatus>("idle");
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    async function loadCatalog() {
      try {
        const catalog = await fetchTravelCatalog(controller.signal);
        if (catalog.products.length === 0 || catalog.inventory.length === 0) {
          setCatalogStatus("empty");
          return;
        }
        const dates = [...new Set(catalog.inventory.map((row) => row.availableDate))].sort();
        setProducts(catalog.products);
        setInventory(catalog.inventory);
        setForm((current) => ({ ...current, arrivalDate: dates[0] ?? "", departureDate: dates[Math.min(2, dates.length - 1)] ?? "" }));
        setCatalogStatus("ready");
      } catch (error: unknown) {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setCatalogError(error instanceof Error ? error.message : "상품을 불러오지 못했습니다.");
        setCatalogStatus("error");
      }
    }
    void loadCatalog();
    return () => controller.abort();
  }, []);

  const availableDates = useMemo(() => [...new Set(inventory.map((row) => row.availableDate))].sort(), [inventory]);
  const minDate = availableDates[0] ?? "";
  const maxDate = availableDates.at(-1) ?? "";
  const selectedDates = useMemo(() => getDatesBetween(form.arrivalDate, form.departureDate), [form.arrivalDate, form.departureDate]);
  const travelers = form.adults + form.childAges.length;
  const nights = getDaysBetween(form.arrivalDate, form.departureDate);
  const foodTags = useMemo(() => getAvailableFoodTags(products), [products]);
  const lodgingOptions = useMemo(() => getAvailableLodgingOptions(products), [products]);
  const searchableProducts = useMemo(() => {
    const term = productSearch.trim().toLocaleLowerCase("ko-KR");
    const candidates = products.filter((product) => product.category !== "숙소");
    if (term) return candidates.filter((product) => `${product.name} ${product.productId} ${product.tags.join(" ")}`.toLocaleLowerCase("ko-KR").includes(term)).slice(0, 8);
    const football = candidates.filter((product) => ["TK-123", "TK-117", "TK-104"].includes(product.productId));
    return football.length > 0 ? football : candidates.slice(0, 6);
  }, [productSearch, products]);

  function updateField<Key extends keyof PlannerForm>(key: Key, value: PlannerForm[Key]) {
    setForm((current) => ({ ...current, [key]: value }));
    setFieldErrors({});
    setSubmitError("");
  }

  function selectGroupType(groupType: PlannerForm["groupType"]) {
    setForm((current) => groupType === "solo" ? { ...current, adults: 1, childAges: [], groupType } : { ...current, adults: Math.max(2, current.adults), groupType });
  }

  function setAdultCount(adults: number) {
    setForm((current) => ({ ...current, adults, groupType: current.groupType === "solo" && adults + current.childAges.length > 1 ? "" : current.groupType }));
  }

  function setChildCount(count: number) {
    setForm((current) => {
      const childAges = count > current.childAges.length ? [...current.childAges, ...Array.from({ length: count - current.childAges.length }, () => 8)] : current.childAges.slice(0, count);
      return { ...current, childAges, groupType: current.groupType === "solo" && count > 0 ? "" : current.groupType };
    });
  }

  function toggleActivity(key: "preferredActivityIds" | "avoidedActivityIds" | "requiredActivityIds", value: string) {
    setForm((current) => {
      const isSelected = current[key].includes(value);
      const next = isSelected ? current[key].filter((item) => item !== value) : [...current[key], value];
      if (key === "preferredActivityIds" && !isSelected) return { ...current, preferredActivityIds: next, avoidedActivityIds: current.avoidedActivityIds.filter((item) => item !== value) };
      if (key === "avoidedActivityIds" && !isSelected) return { ...current, avoidedActivityIds: next, preferredActivityIds: current.preferredActivityIds.filter((item) => item !== value) };
      return { ...current, [key]: next };
    });
  }

  function toggleRequiredProduct(productId: string) {
    setForm((current) => ({ ...current, requiredProducts: current.requiredProducts.some((item) => item.productId === productId) ? current.requiredProducts.filter((item) => item.productId !== productId) : [...current.requiredProducts, { allowAlternative: false, productId }] }));
  }

  function setAlternative(productId: string, allowAlternative: boolean) {
    setForm((current) => ({ ...current, requiredProducts: current.requiredProducts.map((item) => item.productId === productId ? { ...item, allowAlternative } : item) }));
  }

  function loadMinjunExample() {
    setForm({
      additionalRequest: "해온FC 홈경기와 바다 전망 일정을 꼭 포함해 주세요.", adults: 3,
      arrivalDate: availableDates[0] ?? "2026-12-17", arrivalTime: "10:00", avoidedActivityIds: ["museum"], budget: "1600000", childAges: [],
      departureDate: availableDates[Math.min(3, availableDates.length - 1)] ?? "2026-12-20", departureTime: "22:30", foodTags: ["해산물", "현지식"], groupType: "friends",
      lodgingType: "호텔", mobility: "balanced", pace: "balanced", preferredActivityIds: ["sports", "food", "nature"], requiredActivityIds: [],
      requiredProducts: products.some((product) => product.productId === "TK-123") ? [{ allowAlternative: true, productId: "TK-123" }] : [], restaurantReservation: "dinner", roomCount: 2, roomType: "트윈",
    });
    setFieldErrors({});
    setSubmitError("");
  }

  function validateCurrentStep(): boolean {
    const errors: FieldErrors = {};
    if (step === 1 && (!form.groupType || travelers < 1 || form.childAges.some((age) => !Number.isInteger(age) || age < 0 || age > 17))) errors.party = "동행 유형과 인원별 만 나이를 확인해 주세요.";
    if (step === 1 && form.groupType === "solo" && travelers !== 1) errors.party = "혼자 여행은 성인 1명으로 설정해 주세요.";
    if (step === 2 && (!form.arrivalDate || !form.departureDate || form.arrivalDate > form.departureDate || form.arrivalDate < minDate || form.departureDate > maxDate)) errors.dates = `재고 제공 기간(${minDate}~${maxDate}) 안에서 날짜를 선택해 주세요.`;
    if (step === 2 && (!form.budget || Number(form.budget) <= 0)) errors.budget = "전체 여행 예산을 입력해 주세요.";
    if (step === 3 && form.preferredActivityIds.length === 0) errors.preference = "선호 활동을 하나 이상 선택해 주세요.";
    if (step === 4 && (!form.pace || !form.mobility || !form.restaurantReservation)) errors.style = "일정 밀도, 이동 선호, 식당 예약 방식을 모두 선택해 주세요.";
    if (step === 5 && !form.lodgingType) errors.lodging = "선호 숙소 유형을 선택해 주세요.";
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function submitPlanner() {
    if (!validateCurrentStep() || submitStatus === "loading") return;
    setSubmitStatus("loading");
    setSubmitError("");
    try {
      const result = await requestItinerary(buildPlannerRequest(form, products));
      window.sessionStorage.setItem(PLANNER_RESULT_STORAGE_KEY, JSON.stringify(result));
      router.push("/planner/result");
    } catch (error: unknown) {
      setSubmitStatus("failed");
      setSubmitError(error instanceof Error ? error.message : "일정 생성에 실패했습니다. 다시 시도해 주세요.");
    }
  }

  function goNext() {
    if (!validateCurrentStep()) return;
    if (step === stepLabels.length) void submitPlanner();
    else {
      setStep((current) => current + 1);
      window.scrollTo({ behavior: "smooth", top: 0 });
    }
  }

  if (catalogStatus === "loading") return <div className="flex min-h-96 items-center justify-center gap-space-3 text-text-secondary" role="status"><LoaderCircle aria-hidden="true" className="animate-spin" />상품과 재고를 확인하고 있어요.</div>;
  if (catalogStatus === "empty") return <div className="rounded-lg bg-surface-subtle p-space-8 text-center text-text-secondary">현재 조회 가능한 상품 또는 재고가 없습니다.</div>;
  if (catalogStatus === "error") return <div className="mx-auto max-w-planner space-y-space-4 rounded-lg bg-danger-background p-space-6 text-danger-text" role="alert"><p className="flex items-center gap-space-2 font-semibold"><AlertCircle aria-hidden="true" />상품을 불러오지 못했어요.</p><p>{catalogError}</p><Button onClick={() => window.location.reload()} variant="outline">다시 불러오기</Button></div>;

  const firstError = Object.values(fieldErrors)[0];

  return (
    <div className="space-y-space-8">
      <div className="flex flex-wrap items-center justify-between gap-space-3"><p className="text-label font-semibold text-accent">해온시 여행 플래너</p><Button onClick={loadMinjunExample} size="sm" variant="secondary"><Sparkles aria-hidden="true" size={17} />민준 일행 예시</Button></div>
      <StepProgress currentStep={step} labels={stepLabels} totalSteps={stepLabels.length} />
      <div className="grid items-start gap-space-12 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0 space-y-space-8">
          <section aria-labelledby={`planner-step-${step}`} className="space-y-space-8">
            <header className="space-y-space-2"><p className="text-label font-semibold text-accent">STEP {step}</p><h1 id={`planner-step-${step}`} className="text-page-title font-bold">{stepTitles[step - 1]}</h1><p className="text-body-large text-text-secondary">{stepDescriptions[step - 1]}</p></header>

            {step === 1 ? <div className="space-y-space-8">
              <div className="space-y-space-3"><h2 className="text-heading font-semibold">동행 유형</h2><div className="grid grid-cols-2 gap-space-3 sm:grid-cols-4">{[
                { icon: User, label: "혼자", value: "solo" }, { icon: Users, label: "친구", value: "friends" }, { icon: Heart, label: "연인", value: "couple" }, { icon: Baby, label: "가족", value: "family" },
              ].map(({ icon: Icon, label, value }) => <SelectionCard checked={form.groupType === value} key={value} name="group-type" onChange={() => selectGroupType(value as PlannerForm["groupType"])} title={label} value={value}><Icon aria-hidden="true" className="text-accent" size={22} /></SelectionCard>)}</div></div>
              <div className="space-y-space-3"><h2 className="text-heading font-semibold">여행 인원</h2><QuantityStepper label="성인" min={1} onChange={setAdultCount} value={form.adults} /><QuantityStepper label="아동·청소년" max={6} onChange={setChildCount} value={form.childAges.length} />
                {form.childAges.length > 0 ? <div className="grid gap-space-3 rounded-md bg-surface-subtle p-space-4 sm:grid-cols-2">{form.childAges.map((age, index) => <label className="space-y-space-2" key={`child-${index + 1}`}><span className="text-label font-medium">{index + 1}번째 아동 만 나이</span><Input max={17} min={0} onChange={(event) => { const childAges = [...form.childAges]; childAges[index] = Number(event.target.value); updateField("childAges", childAges); }} type="number" value={age} /></label>)}</div> : null}
                {fieldErrors.party ? <p className="text-label text-danger-text" role="alert">{fieldErrors.party}</p> : null}
              </div>
            </div> : null}

            {step === 2 ? <div className="space-y-space-8">
              <div className="space-y-space-3"><h2 className="flex items-center gap-space-2 text-heading font-semibold"><CalendarDays aria-hidden="true" className="text-accent" size={20} />여행 날짜</h2><p className="text-label text-text-secondary">예약 가능 기간: {minDate}~{maxDate}</p><div className="grid gap-space-4 sm:grid-cols-2"><label className="space-y-space-2"><span className="text-label font-medium">시작일</span><Input hasError={Boolean(fieldErrors.dates)} max={maxDate} min={minDate} onChange={(event) => updateField("arrivalDate", event.target.value)} type="date" value={form.arrivalDate} /></label><label className="space-y-space-2"><span className="text-label font-medium">종료일</span><Input hasError={Boolean(fieldErrors.dates)} max={maxDate} min={form.arrivalDate || minDate} onChange={(event) => updateField("departureDate", event.target.value)} type="date" value={form.departureDate} /></label></div><p className="rounded-md bg-accent-subtle px-space-4 py-space-3 text-label text-accent">{nights}박 {nights + 1}일 · 날짜를 바꾸면 상품 재고를 다시 확인합니다.</p>{fieldErrors.dates ? <p className="text-label text-danger-text" role="alert">{fieldErrors.dates}</p> : null}</div>
              <div className="grid gap-space-4 sm:grid-cols-2"><label className="space-y-space-2"><span className="text-label font-medium">해온공항 도착 시간</span><Input onChange={(event) => updateField("arrivalTime", event.target.value)} type="time" value={form.arrivalTime} /></label><label className="space-y-space-2"><span className="text-label font-medium">해온공항 출발 시간</span><Input onChange={(event) => updateField("departureTime", event.target.value)} type="time" value={form.departureTime} /></label></div>
              <div className="space-y-space-3"><h2 className="flex items-center gap-space-2 text-heading font-semibold"><WalletCards aria-hidden="true" className="text-accent" size={20} />전체 여행 예산</h2><label className="relative block"><Input className="pr-14 text-right text-body-large font-semibold" hasError={Boolean(fieldErrors.budget)} inputMode="numeric" onChange={(event) => updateField("budget", event.target.value.replace(/\D/g, ""))} placeholder="900,000" value={form.budget ? Number(form.budget).toLocaleString("ko-KR") : ""} /><span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-text-secondary">원</span></label>{form.budget ? <p className="text-label text-text-secondary">1인당 약 {formatWon(Math.floor(Number(form.budget) / travelers))}</p> : null}<p className="text-caption text-text-tertiary">상품 기본가와 명시된 추가 비용을 포함하며 교통·개인 경비는 제외해요.</p>{fieldErrors.budget ? <p className="text-label text-danger-text" role="alert">{fieldErrors.budget}</p> : null}</div>
            </div> : null}

            {step === 3 ? <div className="space-y-space-8">
              {([ ["preferredActivityIds", "선호 활동"], ["avoidedActivityIds", "비선호 활동"], ["requiredActivityIds", "반드시 포함할 활동"] ] as const).map(([key, label]) => <div className="space-y-space-3" key={key}><h2 className="text-heading font-semibold">{label}</h2>{key === "avoidedActivityIds" ? <p className="text-label text-text-secondary">선호 활동과 같은 항목은 동시에 선택되지 않아요.</p> : null}<div className="flex flex-wrap gap-space-3">{ACTIVITY_OPTIONS.map((option) => <Chip key={option.id} onClick={() => toggleActivity(key, option.id)} selected={form[key].includes(option.id)}>{option.label}</Chip>)}</div></div>)}
              <div className="space-y-space-4 rounded-lg border border-divider bg-surface p-space-4 sm:p-space-6"><div><h2 className="text-heading font-semibold">실제 상품을 필수 일정으로 선택</h2><p className="mt-space-1 text-label text-text-secondary">상품명이나 ID로 검색하세요. 가격과 재고는 DB 조회 결과예요.</p></div><label className="relative block"><Search aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary" size={18} /><Input className="pl-10" onChange={(event) => setProductSearch(event.target.value)} placeholder="예: 홈경기 또는 TK-123" value={productSearch} /></label><div className="space-y-space-3">{searchableProducts.length === 0 ? <p className="rounded-md bg-surface-subtle p-space-4 text-label text-text-secondary">검색 결과가 없습니다.</p> : searchableProducts.map((product) => { const selected = form.requiredProducts.find((item) => item.productId === product.productId); const availability = getInventoryLabel(product, inventory, selectedDates); return <div className="rounded-md border border-divider p-space-4" key={product.productId}><div className="flex flex-col justify-between gap-space-3 sm:flex-row"><div><p className="font-semibold">{product.name}</p><p className="mt-space-1 text-caption text-text-secondary">{product.productId} · {product.area} · {formatWon(product.price)} / {product.priceUnit}</p><p className={`mt-space-1 text-caption ${availability.disabled ? "text-warning-text" : "text-success-text"}`}>{availability.label}</p></div><Button disabled={availability.disabled} onClick={() => toggleRequiredProduct(product.productId)} size="sm" variant={selected ? "secondary" : "outline"}>{selected ? "선택 해제" : "필수로 선택"}</Button></div>{selected ? <label className="mt-space-3 flex items-center gap-space-2 border-t border-divider pt-space-3 text-label text-text-secondary"><input checked={selected.allowAlternative} className="size-5 accent-accent" onChange={(event) => setAlternative(product.productId, event.target.checked)} type="checkbox" />같은 목적의 대체 상품 허용</label> : null}</div>; })}</div></div>
              {fieldErrors.preference ? <p className="text-label text-danger-text" role="alert">{fieldErrors.preference}</p> : null}
            </div> : null}

            {step === 4 ? <div className="space-y-space-8">
              <div className="space-y-space-3"><h2 className="text-heading font-semibold">일정 밀도</h2><div className="grid gap-space-3 sm:grid-cols-3">{[["relaxed", "여유롭게", "하루의 여백을 넉넉히 둬요."], ["balanced", "적당히", "관광과 휴식의 균형을 맞춰요."], ["packed", "알차게", "가능한 경험을 촘촘히 담아요."]].map(([value, title, description]) => <SelectionCard checked={form.pace === value} description={description} key={value} name="pace" onChange={() => updateField("pace", value as PlannerForm["pace"])} title={title} value={value} />)}</div></div>
              <div className="space-y-space-3"><h2 className="text-heading font-semibold">이동 선호</h2><div className="grid gap-space-3 sm:grid-cols-3">{[["minimum", "이동 최소화", "가까운 지역 중심"], ["balanced", "적당한 이동", "동선과 경험의 균형"], ["experience", "여행 경험 우선", "좋은 경험을 우선"]].map(([value, title, description]) => <SelectionCard checked={form.mobility === value} description={description} key={value} name="mobility" onChange={() => updateField("mobility", value as PlannerForm["mobility"])} title={title} value={value} />)}</div></div>
              <div className="space-y-space-3"><h2 className="text-heading font-semibold">식당 예약</h2><div className="grid gap-space-3 sm:grid-cols-3">{[["all", "일정에 맞춰 예약"], ["dinner", "저녁 식사만 예약"], ["none", "예약하지 않음"]].map(([value, title]) => <SelectionCard checked={form.restaurantReservation === value} key={value} name="restaurant" onChange={() => updateField("restaurantReservation", value as PlannerForm["restaurantReservation"])} title={title} value={value} />)}</div></div>
              {form.restaurantReservation && form.restaurantReservation !== "none" ? <div className="space-y-space-3"><h2 className="text-heading font-semibold">음식 취향</h2><div className="flex flex-wrap gap-space-3">{foodTags.map((tag) => <Chip key={tag} onClick={() => updateField("foodTags", form.foodTags.includes(tag) ? form.foodTags.filter((item) => item !== tag) : [...form.foodTags, tag])} selected={form.foodTags.includes(tag)}>{tag}</Chip>)}</div></div> : null}
              {fieldErrors.style ? <p className="text-label text-danger-text" role="alert">{fieldErrors.style}</p> : null}
            </div> : null}

            {step === 5 ? <div className="space-y-space-8">
              <div className="space-y-space-3"><h2 className="text-heading font-semibold">숙소 유형</h2><div className="grid grid-cols-2 gap-space-3 sm:grid-cols-3">{lodgingOptions.map((option) => <SelectionCard checked={form.lodgingType === option.value} key={option.value} name="lodging" onChange={() => updateField("lodgingType", option.value)} title={option.label} value={option.value} />)}</div></div>
              <div className="grid gap-space-4 sm:grid-cols-2"><label className="space-y-space-2"><span className="text-label font-medium">객실 유형</span><select className="h-13 w-full rounded-md border border-border-interactive bg-surface px-space-3" onChange={(event) => updateField("roomType", event.target.value)} value={form.roomType}><option value="">상관없음</option><option value="1인실">1인실</option><option value="트윈">트윈</option><option value="패밀리룸">패밀리룸</option><option value="도미토리">도미토리</option></select></label><div className="space-y-space-2"><span className="block text-label font-medium">희망 객실 수</span><QuantityStepper label="객실" max={5} min={1} onChange={(value) => updateField("roomCount", value)} value={form.roomCount} /></div></div>
              <label className="block space-y-space-2"><span className="text-label font-medium">추가 요청</span><Textarea maxLength={500} onChange={(event) => updateField("additionalRequest", event.target.value)} placeholder="꼭 방문하고 싶은 장소나 중요하게 생각하는 점을 알려 주세요." value={form.additionalRequest} /><span className="block text-right text-caption text-text-tertiary">{form.additionalRequest.length}/500</span></label>
              <div className="rounded-lg bg-surface-subtle p-space-6"><h2 className="mb-space-4 text-heading font-semibold">최종 여행 조건</h2><SummaryContent form={form} /></div>
              {fieldErrors.lodging ? <p className="text-label text-danger-text" role="alert">{fieldErrors.lodging}</p> : null}
            </div> : null}
          </section>

          {firstError ? <p className="flex items-center gap-space-2 text-label text-danger-text" role="alert"><AlertCircle aria-hidden="true" size={18} />{firstError}</p> : null}
          {submitError ? <div className="rounded-md bg-danger-background p-space-4 text-label text-danger-text" role="alert"><p className="font-semibold">일정을 만들지 못했어요.</p><p className="mt-space-1">{submitError}</p></div> : null}
          <nav aria-label="단계 이동" className="sticky bottom-0 z-10 flex items-center justify-between gap-space-3 border-t border-divider bg-page-background/95 py-space-4 backdrop-blur"><Button disabled={step === 1 || submitStatus === "loading"} onClick={() => setStep((current) => current - 1)} variant="outline"><ArrowLeft aria-hidden="true" size={18} />이전</Button><Button className="min-w-36" disabled={submitStatus === "loading"} onClick={goNext} size="lg">{submitStatus === "loading" ? <LoaderCircle aria-hidden="true" className="animate-spin" size={20} /> : step === stepLabels.length ? <Sparkles aria-hidden="true" size={20} /> : null}{submitStatus === "loading" ? "일정 생성 중" : step === stepLabels.length ? "맞춤 여행 일정 만들기" : "다음"}{step < stepLabels.length && submitStatus !== "loading" ? <ArrowRight aria-hidden="true" size={18} /> : null}</Button></nav>
        </div>
        <aside className="sticky top-24 hidden rounded-lg border border-divider bg-surface p-space-6 lg:block"><div className="mb-space-4 flex items-center gap-space-2"><MapPin aria-hidden="true" className="text-accent" size={19} /><h2 className="font-semibold">여행 조건 요약</h2></div><SummaryContent form={form} /><p className="mt-space-6 border-t border-divider pt-space-4 text-caption text-text-tertiary">상품과 재고는 Supabase 카탈로그의 현재 조회 결과를 사용합니다.</p></aside>
      </div>
    </div>
  );
}

export { PlannerWizard };
