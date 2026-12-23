import {
  type ReactNode,
  type RefObject,
  useLayoutEffect,
  useState,
} from "react";

import type { slot } from "@/components/_shared/slot";
import { cn } from "@/lib/utils";

/**
 * 쉬는 플로팅 라벨의 폭 상한을 정하려고 트리거 텍스트 영역(버튼 안 span·검색 input)의 폭을 잰다.
 * suffix·trailingIcon·badge·clearable 슬롯이 차지하는 폭이 가변이라 고정 calc로는 겹침을 막을 수 없다.
 * 측정 전(SSR·첫 페인트)은 null — 프레임의 기본 상한 클래스가 쓰인다.
 */
export function useFloatingLabelRestWidth(
  enabled: boolean,
  textAreaRef: RefObject<HTMLElement | null>,
  remeasureKey?: unknown,
): number | null {
  const [width, setWidth] = useState<number | null>(null);
  useLayoutEffect(() => {
    const node = textAreaRef.current;
    if (!enabled || !node) return;
    const measure = () => setWidth(node.getBoundingClientRect().width);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [enabled, textAreaRef, remeasureKey]);
  return width;
}

/**
 * floating label 노치 프레임(avocado `SelectFloatingFrame` 이관). Select·MultiSelect가 같은 계약을 쓴다.
 *
 * - 프레임이 필드 외관(variantClasses: 높이·배경)을 갖고, 자기 테두리는 투명으로 둔다. 좌우 패딩은 트리거로 옮긴다
 *   (avocado와 다른 점 — 필드 가장자리 패딩 영역을 눌러도 트리거가 받도록). 테두리는
 *   `aria-hidden` fieldset이 그리고, 그 legend가 떠오른 라벨 폭만큼 위 테두리를 끊어 노치를 만든다.
 *   배경 띠로 테두리를 가리지 않으므로 필드 바깥 배경색과 무관하다.
 * - 포커스 테두리색은 이름 있는 그룹(`group/floating`)으로만 반응한다 — 소비자 조상의 이름 없는 `.group`에 영향받지 않는다.
 *   떠오름 여부(`floated`)는 호출부가 JS 상태(값·포커스·열림)로 정한다.
 * - 쉬는 라벨 폭: `restingLabelMaxWidth`(트리거 텍스트 영역 실측 폭)가 있으면 그 폭 + 라벨 좌우 여백
 *   (`2 * var(--spacing-control-pad-mini)`, 라벨 패딩과 같은 변수)까지만 쓴다. 측정 전과 떠오른 상태는 `max-w-[calc(100%-1rem)]`.
 * - 비활성화되면(`enabled=false`) children을 그대로 돌려준다(DOM 불변).
 */
export function SelectFloatingFrame({
  enabled,
  label,
  triggerId,
  attributes,
  floated,
  filledLabel,
  disabled,
  hasError,
  variantClasses,
  fontSize,
  labelLeftClass,
  outlinePaddingClass,
  labelColorClass,
  restingLabelMaxWidth,
  className,
  children,
}: {
  enabled: boolean;
  label?: string;
  triggerId: string;
  /** 바깥 상자에 붙일 테마 이름표. */
  attributes: ReturnType<typeof slot>;
  floated: boolean;
  filledLabel: boolean;
  disabled: boolean;
  hasError: boolean;
  variantClasses: string;
  fontSize: string;
  labelLeftClass: string;
  outlinePaddingClass: string;
  labelColorClass: string;
  restingLabelMaxWidth: number | null;
  className?: string;
  children: ReactNode;
}) {
  if (!enabled) return children;

  const outlineColorClass = hasError
    ? cn("border-border-danger", !disabled && "group-focus-within/floating:border-2")
    : cn(
        "border-border-subtle",
        !disabled && "group-focus-within/floating:border-border-primary",
      );

  return (
    <div
      {...attributes}
      className={cn(
        variantClasses,
        // 좌우 패딩은 트리거가 갖는다(px-0) — 필드 가장자리까지 눌러도 열리게. 라벨·노치는 절대 위치라 영향 없다.
        "group/floating relative flex min-w-0 items-center border-transparent px-0 focus-within:border-transparent focus-within:outline-hidden",
        className,
      )}
      data-floating-label="true"
      data-floated={floated ? "true" : "false"}
      data-disabled={disabled ? "true" : undefined}
    >
      <fieldset
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute -top-[5px] -right-px -bottom-px -left-px m-0 min-w-0 overflow-hidden rounded-[inherit] border-control bg-transparent transition-colors",
          outlinePaddingClass,
          outlineColorClass,
        )}
      >
        <legend
          aria-hidden="true"
          className={cn(
            "invisible float-none -ml-control-pad-mini block h-[11px] w-auto max-w-[0.01px] overflow-hidden whitespace-nowrap p-0 text-control-mini transition-[max-width] duration-control ease-control motion-reduce:transition-none",
            floated && "max-w-full",
          )}
        >
          <span className="visible inline-block px-control-pad-mini opacity-0">
            {label}
          </span>
        </legend>
      </fieldset>
      <label
        className={cn(
          "pointer-events-none absolute z-10 max-w-[calc(100%-1rem)] truncate px-control-pad-mini font-control-field",
          labelLeftClass,
          "transition-[color,top,font-size,transform] duration-control ease-control motion-reduce:transition-none",
          floated
            ? "top-0 -translate-y-1/2 text-control-mini"
            : cn("top-1/2 -translate-y-1/2", fontSize),
          filledLabel &&
            floated &&
            disabled &&
            "rounded-t-control-mini bg-bg-disabled",
          labelColorClass,
        )}
        // 쉬는 동안은 트리거 텍스트 영역 폭 + 좌우 여백(px-control-pad-mini ×2)까지만 — 슬롯과 겹치지 않게.
        // 여백은 라벨 패딩과 같은 변수로 더한다 — 소비자가 --spacing-control-pad-mini를 바꿔도 상한이 함께 맞는다.
        style={
          !floated && restingLabelMaxWidth !== null
            ? {
                maxWidth: `calc(${restingLabelMaxWidth}px + 2 * var(--spacing-control-pad-mini))`,
              }
            : undefined
        }
        htmlFor={triggerId}
      >
        {label}
      </label>
      {children}
    </div>
  );
}
