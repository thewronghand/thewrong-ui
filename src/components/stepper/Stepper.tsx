import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";

import { useThemedMotion } from "@/components/_shared/themed-motion";
import { slot } from "@/components/_shared/slot";
import { AnimatedHeight } from "@/components/animated-height";
import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";

export interface StepperStep {
  id: string;
  label: string;
  description?: string;
  /** 지난 단계는 건너뜀, 앞으로 올 단계는 건너뜀 예정으로 표시한다. 현재 단계가 우선한다. */
  skipped?: boolean;
}

export type StepperOrientation = "horizontal" | "vertical";
export type StepperStepStatus =
  | "completed"
  | "current"
  | "pending"
  | "skipped"
  | "skipped-pending";
export type StepperStepContentTransition = "height" | "none";
export type StepperTransition = "none" | "fade" | "scale" | "slide";
export type StepperSlideDirection = "left" | "right" | "up" | "down";

export interface StepperStepContentContext {
  step: StepperStep;
  index: number;
  status: StepperStepStatus;
}

export interface StepperProps {
  /** 단계 목록. */
  steps: readonly StepperStep[];
  /** 현재 단계의 위치. 0부터 센다. */
  currentStep: number;
  /** 배치 방향. */
  orientation?: StepperOrientation;
  /** 단계 표시를 눌러 이동할 수 있게 한다. */
  allowNonLinear?: boolean;
  /** 단계를 누르면 그 위치로 호출한다. `allowNonLinear`와 함께 줘야 누를 수 있다. */
  onStepChange?: (step: number) => void;
  /** 세로형 단계 콘텐츠. 대기와 건너뜀 예정(skipped-pending)은 숨긴다. */
  renderStepContent?: (context: StepperStepContentContext) => ReactNode;
  /** 세로형 단계 콘텐츠의 펼침·접힘 전환. 기본 height. */
  stepContentTransition?: StepperStepContentTransition;
  /** 바깥 요소에 병합하는 클래스. */
  className?: string;
  /** 단계 목록의 이름. aria-labelledby가 있으면 그 이름이 우선한다. */
  "aria-label"?: string;
  /** 목록 이름으로 쓸 요소의 id. */
  "aria-labelledby"?: string;
}

export interface StepperContentProps {
  /** 현재 콘텐츠의 키. 바뀌면 전환한다. */
  stepKey: string;
  /** 앞으로 가면 1, 뒤로 가면 -1. */
  direction?: 1 | -1;
  /** 전환 모양. */
  transition?: StepperTransition;
  /** `slide`일 때 움직이는 방향. */
  slideDirection?: StepperSlideDirection;
  children: ReactNode;
  /** 바깥 요소에 병합하는 클래스. */
  className?: string;
}

interface MotionCustom {
  direction: 1 | -1;
  transition: StepperTransition;
  slideDirection: StepperSlideDirection;
  reducedMotion: boolean;
}

type MotionPhase = "enter" | "center" | "exit";

export function resolveStepperMotion(
  phase: MotionPhase,
  custom: MotionCustom,
): Record<string, number> {
  if (custom.reducedMotion || custom.transition === "none") {
    return { opacity: 1, x: 0, y: 0, scale: 1 };
  }
  if (phase === "center") return { opacity: 1, x: 0, y: 0, scale: 1 };
  if (custom.transition === "fade") {
    return { opacity: 0, x: 0, y: 0, scale: 1 };
  }
  if (custom.transition === "scale") {
    return {
      opacity: 0,
      x: 0,
      y: 0,
      scale: phase === "enter" ? 0.98 : 1.02,
    };
  }
  const offset = slideOffset(custom.slideDirection);
  const phaseDirection =
    phase === "enter" ? custom.direction : -custom.direction;
  return {
    opacity: 0,
    x: (offset.x ?? 0) * phaseDirection,
    y: (offset.y ?? 0) * phaseDirection,
    scale: 1,
  };
}

const motionVariants = {
  enter: (custom: MotionCustom) => resolveStepperMotion("enter", custom),
  center: (custom: MotionCustom) => resolveStepperMotion("center", custom),
  exit: (custom: MotionCustom) => resolveStepperMotion("exit", custom),
};

interface StatusLook {
  marker: string;
  label: string;
  /** 색만으로 알 수 없어 글자로도 알리는 상태. */
  note?: { message: "skipped" | "willBeSkipped"; className: string };
  /** 아직 오지 않아 세로형 콘텐츠를 숨기는지. */
  isAhead?: boolean;
}

const STATUS_LOOK: Record<StepperStepStatus, StatusLook> = {
  current: { marker: "border-primary-indicator bg-primary text-fg-on-primary", label: "text-fg-default" },
  completed: { marker: "border-primary-indicator bg-primary-subtle text-primary-fg", label: "text-fg-muted" },
  pending: { marker: "border-border-subtle bg-bg-surface text-fg-subtle", label: "text-fg-subtle", isAhead: true },
  skipped: {
    marker: "border-dashed border-fg-default bg-bg-surface text-fg-default line-through",
    label: "text-fg-default line-through",
    note: { message: "skipped", className: "text-fg-default" },
  },
  "skipped-pending": {
    marker: "border-dashed border-fg-default bg-bg-surface text-fg-default",
    label: "text-fg-subtle",
    note: { message: "willBeSkipped", className: "text-fg-subtle" },
    isAhead: true,
  },
};

function getStatus(step: StepperStep, index: number, currentStep: number): StepperStepStatus {
  if (index === currentStep) return "current";
  if (index < currentStep) return step.skipped ? "skipped" : "completed";
  return step.skipped ? "skipped-pending" : "pending";
}

/** 단계 표시는 상태와 검증을 소유하지 않는다. 유효한 단계와 이동 검증은 호출부에서 관리하고,
 * 여러 단계를 건너뛰려면 훅과 표시 양쪽에 allowNonLinear를 지정한다. */
export function Stepper({
  steps,
  currentStep,
  orientation = "horizontal",
  allowNonLinear = false,
  onStepChange,
  renderStepContent,
  stepContentTransition = "height",
  className,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
}: StepperProps) {
  const messages = useMessages();
  return (
    <ol
      {...slot("stepper", { orientation })}
      className={cn(
        "flex",
        orientation === "horizontal" ? "w-full items-start" : "flex-col gap-5",
        className,
      )}
      aria-label={ariaLabel ?? (ariaLabelledBy ? undefined : messages.steps)}
      aria-labelledby={ariaLabelledBy}
    >
      {steps.map((step, index) => {
        const status = getStatus(step, index, currentStep);
        const { marker: markerClass, note, isAhead } = STATUS_LOOK[status];
        const canSelect = allowNonLinear && Boolean(onStepChange);
        const content =
          orientation === "vertical"
            ? renderStepContent?.({ step, index, status })
            : null;
        const marker = (
          <span
            {...slot("stepper-marker", { status })}
            className={cn(
              "flex h-7 w-7 shrink-0 items-center justify-center rounded-chip border text-xs font-semibold transition-colors",
              "group-focus-visible/step:relative group-focus-visible/step:z-10 group-focus-visible/step:ring-2 group-focus-visible/step:ring-focus-primary group-focus-visible/step:ring-offset-2 group-focus-visible/step:ring-offset-bg-surface",
              markerClass,
            )}
            aria-hidden="true"
          >
            {index + 1}
          </span>
        );

        return (
          <li
            key={step.id}
            {...slot("stepper-step", { orientation, status })}
            className={cn(
              "relative flex min-w-0",
              orientation === "horizontal"
                ? "flex-1 items-start"
                : "grid grid-cols-[1.75rem_minmax(0,1fr)] gap-x-3",
            )}
            aria-current={status === "current" ? "step" : undefined}
            data-status={status}
          >
            {canSelect ? (
              <button
                type="button"
                className={cn(
                  "group/step flex min-w-0 text-left focus-visible:outline-none",
                  orientation === "horizontal"
                    ? "w-full flex-col items-center gap-1.5"
                    : "col-span-2 grid grid-cols-[1.75rem_minmax(0,1fr)] items-center gap-x-3",
                )}
                onClick={() => onStepChange?.(index)}
                aria-label={`${messages.stepName(index + 1, step.label)}${note ? ` (${messages[note.message]})` : ""}`}
              >
                {marker}
                <StepText
                  step={step}
                  orientation={orientation}
                  status={status}
                />
              </button>
            ) : (
              <div
                className={cn(
                  "flex min-w-0",
                  orientation === "horizontal"
                    ? "w-full flex-col items-center gap-1.5 text-center"
                    : "col-span-2 grid grid-cols-[1.75rem_minmax(0,1fr)] items-center gap-x-3",
                )}
              >
                {marker}
                <StepText
                  step={step}
                  orientation={orientation}
                  status={status}
                />
              </div>
            )}
            {orientation === "vertical" && renderStepContent && (
              <div className="col-start-2 min-w-0" data-step-content={step.id}>
                <AnimatedHeight
                  durationMs={stepContentTransition === "height" ? 220 : 0}
                >
                  <div hidden={isAhead} className="px-3 pt-3">
                    {content}
                  </div>
                </AnimatedHeight>
              </div>
            )}
            {index < steps.length - 1 && (
              <span
                {...slot("stepper-connector", { orientation, status })}
                className={cn(
                  "absolute bg-border-subtle",
                  orientation === "horizontal"
                    ? "left-[calc(50%+18px)] right-[calc(-50%+18px)] top-3.5 h-px"
                    : "left-3.5 top-9 h-[calc(100%+4px)] w-px",
                )}
                aria-hidden="true"
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}

function StepText({
  step,
  orientation,
  status,
}: {
  step: StepperStep;
  orientation: StepperOrientation;
  status: StepperStepStatus;
}) {
  const messages = useMessages();
  const { label, note } = STATUS_LOOK[status];
  return (
    <span className={cn("min-w-0", orientation === "horizontal" && "px-1")}>
      <span
        className={cn(
          // 가로 모드는 좁은 마커 아래 붙는 캡션이라 12px이 맞지만, 세로
          // 모드는 마커 옆에 놓이는 "행 제목"이라 같은 크기면 너무 작게
          // 읽힌다(사용자 지적) — control 스케일(14px)을 쓴다.
          "block truncate font-medium",
          orientation === "horizontal" ? "text-xs" : "text-sm",
          label,
        )}
      >
        {step.label}
      </span>
      {note && <span className={cn("block text-xs", note.className)}>{messages[note.message]}</span>}
      {step.description && (
        <span className="mt-0.5 hidden text-xs text-fg-muted sm:block">
          {step.description}
        </span>
      )}
    </span>
  );
}

function slideOffset(slideDirection: StepperSlideDirection): {
  x?: number;
  y?: number;
} {
  if (slideDirection === "left") return { x: 20 };
  if (slideDirection === "right") return { x: -20 };
  if (slideDirection === "up") return { y: 20 };
  return { y: -20 };
}

/** 단계 콘텐츠를 전환한다. stepKey는 단계마다 고유해야 종료와 진입을 구분한다.
 * 움직임을 원치 않으면 transition="none"을 쓰며 시스템의 동작 줄이기도 따른다. */
export function StepperContent({
  stepKey,
  direction = 1,
  transition = "fade",
  slideDirection = "left",
  children,
  className,
}: StepperContentProps) {
  const { isStill } = useThemedMotion();
  const custom: MotionCustom = {
    direction,
    transition,
    slideDirection,
    reducedMotion: isStill,
  };

  return (
    <AnimatePresence mode="wait" initial={false} custom={custom}>
      <StepperMotionContent key={stepKey} className={className} custom={custom}>
        {children}
      </StepperMotionContent>
    </AnimatePresence>
  );
}

function StepperMotionContent({
  custom,
  className,
  children,
}: {
  custom: MotionCustom;
  className?: string;
  children: ReactNode;
}) {
  const { seconds } = useThemedMotion();
  return (
    <motion.div
      className={className}
      custom={custom}
      variants={motionVariants}
      initial="enter"
      animate="center"
      exit="exit"
      transition={{
        duration:
          custom.transition === "none" ? 0 : seconds(0.18),
      }}
    >
      {children}
    </motion.div>
  );
}
