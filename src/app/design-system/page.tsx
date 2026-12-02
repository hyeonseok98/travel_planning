import { CalendarDays, ChevronRight, Heart } from "lucide-react";
import { notFound } from "next/navigation";
import { PageContainer, SectionHeading } from "@/components/layouts";
import {
  Badge,
  Button,
  Card,
  Checkbox,
  Chip,
  IconButton,
  Input,
  RadioGroup,
  Select,
  SelectionCard,
  StepProgress,
  Textarea,
} from "@/components/ui";

export default function DesignSystemShowcasePage() {
  if (process.env.NODE_ENV !== "development") {
    notFound();
  }

  return (
    <main className="min-h-dvh bg-page-background py-space-12 sm:py-space-16">
      <PageContainer className="space-y-space-16">
        <header className="max-w-2xl space-y-space-4">
          <Badge variant="info">개발 환경 전용</Badge>
          <h1 className="text-display font-bold text-text-primary">여행 플래닝 디자인 시스템</h1>
          <p className="text-body-large text-text-secondary">
            라벤더 퍼플 기반의 색상, 입력, 선택 및 단계 진행 상태를 한 화면에서 점검합니다.
          </p>
        </header>

        <section className="space-y-space-6" aria-labelledby="color-title">
          <SectionHeading eyebrow="Foundation" title="Color & Typography" />
          <Card className="space-y-space-6">
            <h2 id="color-title" className="text-heading font-semibold text-text-primary">
              역할 기반 색상
            </h2>
            <div className="grid gap-space-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                ["Accent", "bg-accent text-text-inverse"],
                ["Accent subtle", "bg-accent-subtle text-text-primary"],
                ["Success", "bg-success-background text-success-text"],
                ["Warning", "bg-warning-background text-warning-text"],
                ["Danger", "bg-danger-background text-danger-text"],
                ["Info", "bg-info-background text-info-text"],
              ].map(([label, className]) => (
                <div className={`rounded-md p-space-4 text-label font-medium ${className}`} key={label}>
                  {label}
                </div>
              ))}
            </div>
            <div className="space-y-space-2">
              <p className="text-page-title font-bold text-text-primary">여행의 설렘을 더 선명하게</p>
              <p className="text-section-title font-bold text-text-primary">Section Title</p>
              <p className="text-heading font-semibold text-text-primary">Heading</p>
              <p className="text-body-large text-text-secondary">16px Body Large · 26px line-height</p>
              <p className="text-body text-text-secondary">15px Body · 24px line-height</p>
              <p className="text-label font-medium text-text-secondary">14px Label</p>
              <p className="text-caption text-text-tertiary">12px Caption</p>
            </div>
          </Card>
        </section>

        <section className="space-y-space-6" aria-labelledby="action-title">
          <SectionHeading eyebrow="Actions" title="Buttons & feedback" />
          <Card className="space-y-space-6">
            <h2 id="action-title" className="sr-only">버튼과 피드백</h2>
            <div className="flex flex-wrap items-center gap-space-3">
              <Button>여행 일정 만들기</Button>
              <Button variant="secondary">저장하기</Button>
              <Button variant="outline">이전</Button>
              <Button variant="ghost">나중에</Button>
              <Button variant="danger">삭제</Button>
              <Button disabled>비활성</Button>
              <IconButton label="찜 목록 보기">
                <Heart aria-hidden="true" size={20} />
              </IconButton>
            </div>
            <p className="text-caption text-text-secondary">Tab 키로 포커스 링과 44px 이상의 터치 영역을 확인할 수 있습니다.</p>
          </Card>
        </section>

        <section className="space-y-space-6" aria-labelledby="form-title">
          <SectionHeading eyebrow="Forms" title="명확한 입력과 선택" />
          <div className="grid gap-space-6 lg:grid-cols-2">
            <Card className="space-y-space-4">
              <h2 id="form-title" className="text-heading font-semibold text-text-primary">입력 요소</h2>
              <div className="space-y-space-2">
                <label className="text-label font-medium text-text-primary" htmlFor="destination">
                  여행지
                </label>
                <Input id="destination" placeholder="예: 제주" />
              </div>
              <div className="space-y-space-2">
                <label className="text-label font-medium text-text-primary" htmlFor="travel-style">
                  여행 스타일
                </label>
                <Select id="travel-style" defaultValue="">
                  <option value="" disabled>
                    선택해 주세요
                  </option>
                  <option value="relax">휴양</option>
                  <option value="activity">액티비티</option>
                </Select>
              </div>
              <div className="space-y-space-2">
                <label className="text-label font-medium text-text-primary" htmlFor="request">
                  여행 요청사항
                </label>
                <Textarea id="request" placeholder="꼭 가고 싶은 장소나 선호를 입력해 주세요." />
              </div>
              <div className="space-y-space-2">
                <label className="text-label font-medium text-text-primary" htmlFor="invalid-destination">
                  오류 예시
                </label>
                <Input hasError id="invalid-destination" defaultValue="" placeholder="여행지를 입력해 주세요" />
                <p className="text-caption text-danger-text" role="alert">
                  여행지를 입력해 주세요.
                </p>
              </div>
              <Checkbox defaultChecked label="여행 일정 알림 받기" />
              <RadioGroup
                defaultValue="2"
                legend="여행 인원"
                name="traveler-count"
                options={[
                  { label: "1명", value: "1" },
                  { label: "2명", value: "2" },
                  { label: "3명 이상", value: "3" },
                ]}
              />
            </Card>

            <Card className="space-y-space-4">
              <h2 className="text-heading font-semibold text-text-primary">선택 카드</h2>
              <div className="grid gap-space-3">
                <SelectionCard defaultChecked description="맛집과 관광을 균형 있게 추천합니다." name="travel-theme" title="알찬 여행" value="balanced" />
                <SelectionCard description="여유로운 동선과 휴식 시간을 우선합니다." name="travel-theme" title="느긋한 여행" value="relaxed" />
              </div>
              <div className="flex flex-wrap gap-space-2" aria-label="관심사 선택">
                <Chip selected>맛집</Chip>
                <Chip>자연</Chip>
                <Chip>전시</Chip>
              </div>
            </Card>
          </div>
        </section>

        <section className="space-y-space-6" aria-labelledby="progress-title">
          <SectionHeading eyebrow="Planner" title="단계별 진행" />
          <Card className="space-y-space-6">
            <h2 id="progress-title" className="sr-only">단계별 진행 상태</h2>
            <StepProgress currentStep={2} labels={["여행지", "여행 취향", "일정 확인", "완료"]} totalSteps={4} />
            <div className="flex items-center justify-between rounded-lg bg-accent-subtle p-space-4">
              <div className="flex items-center gap-space-3">
                <CalendarDays aria-hidden="true" className="text-accent" size={24} />
                <div>
                  <p className="text-label font-medium text-text-primary">다음 단계</p>
                  <p className="text-body text-text-secondary">선호하는 여행 방식을 골라 주세요.</p>
                </div>
              </div>
              <Button aria-label="다음 단계로 이동" size="sm">
                <ChevronRight aria-hidden="true" size={18} />
              </Button>
            </div>
          </Card>
        </section>
      </PageContainer>
    </main>
  );
}