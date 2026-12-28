import { ChevronLeft, ChevronRight, Pause, Play } from "@/components/_shared/icons";
import { Children, forwardRef, useEffect, useRef, useState, type ComponentPropsWithoutRef, type ReactNode } from "react";

import { motionScale, motionSteps, runSteps } from "@/components/_shared/motion-scale";
import { slot } from "@/components/_shared/slot";
import { useControllable } from "@/components/_shared/use-controllable";
import { IconButton } from "@/components/icon-button";
import { useMediaQuery } from "@/hooks/useMediaQuery";
import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";

export interface CarouselProps extends Omit<ComponentPropsWithoutRef<"div">, "defaultValue"> {
  /** 무엇의 모음인지. 예: "추천 상품". */
  "aria-label": string;
  /** 슬라이드 하나가 자식 하나다. */
  children: ReactNode;
  /** 맨 앞에 보이는 슬라이드의 위치(0부터, 제어). */
  value?: number;
  /** @default 0 */
  defaultValue?: number;
  onValueChange?: (index: number) => void;
  /** 한 번에 보일 개수. 모바일은 항상 1개다. @default 1 */
  slidesPerView?: 1 | 2 | 3 | 4;
  /** 지정하면 이 간격(ms)으로 넘긴다. 포인터나 포커스가 안에 있으면 멈추고, 움직임 감소 설정에서는 넘기지 않는다. */
  autoPlayMs?: number;
  /** 아래쪽 점. @default true */
  hasIndicators?: boolean;
}

const SLIDE_CLASS = {
  1: "basis-full",
  2: "basis-full sm:basis-[calc((100%-1rem)/2)]",
  3: "basis-full sm:basis-[calc((100%-2rem)/3)]",
  4: "basis-full sm:basis-[calc((100%-3rem)/4)]",
};

/**
 * 옆으로 넘겨 보는 묶음. 손가락·트랙패드로 밀거나 버튼과 점으로 옮긴다.
 *
 * - 뒤쪽 슬라이드는 잘 보지 않는다. 꼭 봐야 하는 내용은 `Grid`로 펼쳐 둔다.
 * - 자동으로 넘기면 정지 버튼이 함께 나온다.
 *
 * @example
 * ```tsx
 * <Carousel aria-label="추천 상품" slidesPerView={3}>
 *   {products.map((product) => <Card key={product.id} title={product.name} />)}
 * </Carousel>
 * ```
 */
export const Carousel = forwardRef<HTMLDivElement, CarouselProps>(
  (
    { children, value, defaultValue = 0, onValueChange, slidesPerView = 1, autoPlayMs, hasIndicators = true, className, ...props },
    ref,
  ) => {
    const messages = useMessages();
    const slides = Children.toArray(children);
    const [index, setIndex] = useControllable(value, defaultValue, onValueChange);
    const trackRef = useRef<HTMLDivElement>(null);
    const [lastIndex, setLastIndex] = useState(Math.max(0, slides.length - slidesPerView));
    const [isPaused, setIsPaused] = useState(false);
    const [isEngaged, setIsEngaged] = useState(false);
    const prefersReducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
    const current = Math.min(Math.max(0, index), lastIndex);
    const currentRef = useRef(current);
    currentRef.current = current;
    // 버튼으로 옮기는 동안 지나가는 슬라이드를 현재 위치로 알리지 않는다.
    const targetRef = useRef<number | null>(null);
    const isSteppingRef = useRef(false);
    const scrollEndTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

    /** 슬라이드 하나를 넘기는 거리(px). */
    const getStride = () => {
      const [first, second] = Array.from(trackRef.current?.children ?? []) as HTMLElement[];
      return second ? second.offsetLeft - first.offsetLeft : (first?.offsetWidth ?? 0);
    };

    // 화면 폭에 따라 보이는 개수가 달라지므로 마지막 위치를 실제 크기로 잰다.
    useEffect(() => {
      const track = trackRef.current;
      if (!track) return;
      const measure = () => {
        const stride = getStride();
        if (stride === 0) return;
        const visible = Math.max(1, Math.round((track.clientWidth + 16) / stride));
        setLastIndex(Math.max(0, slides.length - visible));
        // 폭이 바뀌어도 보던 슬라이드에 머문다.
        track.scrollTo({ left: currentRef.current * stride, behavior: "instant" });
      };
      const observer = new ResizeObserver(measure);
      observer.observe(track);
      return () => observer.disconnect();
    }, [slides.length]);

    useEffect(() => {
      const track = trackRef.current;
      const stride = getStride();
      if (!track) return;
      if (stride === 0 || Math.abs(track.scrollLeft - current * stride) < 2) {
        track.style.scrollSnapType = "";
        return;
      }
      targetRef.current = current;
      const steps = prefersReducedMotion ? 0 : motionSteps(track);
      if (steps === 0) {
        track.style.scrollSnapType = "";
        const isStill = prefersReducedMotion || motionScale(track) === 0;
        track.scrollTo({ left: current * stride, behavior: isStill ? "instant" : "smooth" });
        return;
      }
      // 스냅이 켜져 있으면 중간에 멈춘 자리에서 가까운 슬라이드로 끌려간다.
      track.style.scrollSnapType = "none";
      const from = track.scrollLeft;
      isSteppingRef.current = true;
      const stop = runSteps(
        steps,
        (progress) => track.scrollTo({ left: from + (current * getStride() - from) * progress, behavior: "instant" }),
        () => {
          isSteppingRef.current = false;
          track.style.scrollSnapType = "";
        },
      );
      return () => {
        isSteppingRef.current = false;
        stop();
      };
    }, [current, prefersReducedMotion]);

    useEffect(
      () => () => {
        if (scrollEndTimer.current) clearTimeout(scrollEndTimer.current);
      },
      [],
    );
    const handleScroll = () => {
      if (scrollEndTimer.current) clearTimeout(scrollEndTimer.current);
      scrollEndTimer.current = setTimeout(() => {
        const track = trackRef.current;
        const stride = getStride();
        if (!track || stride === 0 || isSteppingRef.current) return;
        const settled = Math.min(lastIndex, Math.round(track.scrollLeft / stride));
        const wasProgrammatic = targetRef.current === settled;
        targetRef.current = null;
        if (!wasProgrammatic && settled !== currentRef.current) setIndex(settled);
      }, 100);
    };

    const canAutoPlay = autoPlayMs !== undefined && !prefersReducedMotion && lastIndex > 0;
    const isPlaying = canAutoPlay && !isPaused && !isEngaged;
    useEffect(() => {
      if (!isPlaying) return;
      const timer = setInterval(() => setIndex(currentRef.current >= lastIndex ? 0 : currentRef.current + 1), autoPlayMs);
      return () => clearInterval(timer);
    }, [isPlaying, autoPlayMs, lastIndex, setIndex]);

    return (
      <div
        {...slot("carousel")}
        role="region"
        aria-roledescription={messages.carousel}
        {...props}
        ref={ref}
        onPointerEnter={(event) => {
          props.onPointerEnter?.(event);
          if (event.pointerType === "mouse") setIsEngaged(true);
        }}
        onPointerLeave={(event) => {
          props.onPointerLeave?.(event);
          setIsEngaged(false);
        }}
        onFocus={(event) => {
          props.onFocus?.(event);
          if (event.target.matches(":focus-visible")) setIsEngaged(true);
        }}
        onBlur={(event) => {
          props.onBlur?.(event);
          if (!event.currentTarget.contains(event.relatedTarget)) setIsEngaged(false);
        }}
        className={cn("flex min-w-0 flex-col gap-3", className)}
      >
        <div className="relative min-w-0">
          <div
            ref={trackRef}
            onScroll={handleScroll}
            // 화살표 키로도 넘긴다. Safari는 넘치는 영역에 저절로 포커스를 주지 않는다.
            tabIndex={0}
            role="group"
            aria-label={messages.slides}
            aria-live={isPlaying ? "off" : "polite"}
            className="peer scroll-body-chrome-hidden relative isolate flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain outline-none"
          >
            {slides.map((slide, position) => {
              const isVisible = position >= current && position < current + slides.length - lastIndex;
              return (
                <div
                  key={position}
                  {...slot("carousel-slide")}
                  role="group"
                  aria-roledescription={messages.slide}
                  aria-label={messages.slidePosition(position + 1, slides.length)}
                  aria-hidden={!isVisible || undefined}
                  // 화면 밖 슬라이드의 버튼으로 Tab이 가지 않게 한다.
                  ref={(node) => {
                    if (node) node.inert = !isVisible;
                  }}
                  className={cn("min-w-0 shrink-0 grow-0 snap-start", SLIDE_CLASS[slidesPerView])}
                >
                  {slide}
                </div>
              );
            })}
          </div>
          {/*
            슬라이드가 덮지 않도록 포커스 선을 위에 따로 그린다. 사진 위에서도 보이게 안쪽에 바탕색 선을 겹친다.
            선의 절반은 바깥에 걸쳐 슬라이드의 테두리와 구분하고, 넘치는 것을 자르는 부모 안에서는 안쪽 절반이 남는다.
          */}
          <span
            aria-hidden="true"
            data-carousel-focus=""
            className="pointer-events-none absolute inset-0 hidden border-4 border-bg-surface outline-4 -outline-offset-2 outline-focus-primary peer-focus-visible:block"
          />
        </div>
        {lastIndex > 0 && (
          <div className="flex items-center justify-center gap-2">
            {canAutoPlay && (
              <IconButton aria-label={isPaused ? messages.startAutoPlay : messages.stopAutoPlay} size="mini" onClick={() => setIsPaused(!isPaused)}>
                {isPaused ? <Play /> : <Pause />}
              </IconButton>
            )}
            <IconButton aria-label={messages.previous} size="mini" disabled={current === 0} onClick={() => setIndex(current - 1)}>
              <ChevronLeft />
            </IconButton>
            {hasIndicators && (
              <div className="flex items-center">
                {Array.from({ length: lastIndex + 1 }, (_, position) => (
                  <button
                    key={position}
                    type="button"
                    aria-label={messages.goToSlide(position + 1)}
                    aria-current={position === current || undefined}
                    onClick={() => setIndex(position)}
                    className="group flex h-6 min-w-6 cursor-pointer items-center justify-center rounded-circle outline-none focus-visible:ring-button focus-visible:ring-focus-primary"
                  >
                    <span
                      {...slot("carousel-indicator", { current: position === current })}
                      className={cn(
                        "h-2 rounded-chip transition-[width,background-color] duration-control motion-reduce:transition-none",
                        position === current ? "w-5 bg-primary-fg" : "w-2 bg-border-default group-hover:bg-icon-secondary",
                      )}
                    />
                  </button>
                ))}
              </div>
            )}
            <IconButton aria-label={messages.next} size="mini" disabled={current === lastIndex} onClick={() => setIndex(current + 1)}>
              <ChevronRight />
            </IconButton>
          </div>
        )}
      </div>
    );
  },
);

Carousel.displayName = "Carousel";
