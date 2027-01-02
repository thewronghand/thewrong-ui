import type { FormFieldSize } from "@/components/_shared/form-size-tokens";
import { ChevronDown } from "@/components/_shared/icons";
import { slot } from "@/components/_shared/slot";
import { useHoldRepeat } from "@/components/_shared/use-hold-repeat";
import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";

import type { InputVariant } from "./types";

const ICON_SIZE_CLASS: Record<FormFieldSize, string> = {
  mini: "size-3",
  small: "size-3.5",
  medium: "size-4",
  large: "size-4.5",
};
/** 앞의 간격과 상자의 오른쪽 여백을 일부 덮어, 좁은 칸에서 숫자가 보이는 폭을 지킨다.
 * 앞에 단위나 아이콘이 있으면 겹치지 않게 간격을 둔다. */
const PULL_CLASS: Record<FormFieldSize, string> = {
  mini: "[input+&]:-ms-1.5 -me-1.5",
  small: "[input+&]:-ms-2 -me-2.75",
  medium: "[input+&]:-ms-2 -me-2.5",
  large: "[input+&]:-ms-2 -me-3.5",
};

interface StepButtonsProps {
  size: FormFieldSize;
  variant: InputVariant;
  /** 입력칸의 이름. 버튼의 이름에 붙는다. */
  name: string | undefined;
  /** 값을 바꿨으면 true, 범위 끝이면 false. */
  stepBy: (count: number) => boolean;
  /** 그쪽으로 더 바꿀 수 있는지. */
  canStep: (count: number) => boolean;
}

/** 값을 한 칸씩 올리고 내리는 위아래 버튼. */
export function StepButtons({ size, variant, name, stepBy, canStep }: StepButtonsProps) {
  const messages = useMessages();
  const getHoldProps = useHoldRepeat({ stepBy });
  const labels = name ? [messages.increaseItem(name), messages.decreaseItem(name)] : [messages.increase, messages.decrease];

  const renderButton = (count: 1 | -1) => (
    <button
      {...slot("input-step-button", { direction: count > 0 ? "up" : "down" })}
      type="button"
      // 입력칸의 ↑·↓로 같은 일을 할 수 있어 Tab 순서에서 뺀다.
      tabIndex={-1}
      aria-label={count > 0 ? labels[0] : labels[1]}
      disabled={!canStep(count)}
      {...getHoldProps(count)}
      className={cn(
        "group/step flex min-h-0 flex-1 cursor-pointer touch-manipulation justify-center px-0.5 text-fg-muted select-none hover:bg-bg-muted hover:text-fg-default disabled:pointer-events-none disabled:bg-transparent disabled:text-icon-disabled",
        count > 0 ? "items-end" : "items-start",
      )}
    >
      <ChevronDown
        aria-hidden="true"
        className={cn(
          "shrink-0 transition-transform duration-control",
          // line은 size와 상관없이 글자가 작다.
          ICON_SIZE_CLASS[variant === "line" ? "small" : size],
          count > 0 ? "rotate-180 group-enabled/step:group-active/step:-translate-y-0.5" : "group-enabled/step:group-active/step:translate-y-0.5",
        )}
      />
    </button>
  );

  return (
    <span
      // 누르는 동안 포커스를 입력칸에서 뺏지 않는다. 뺏으면 치던 글이 먼저 되돌아가 ↑·↓와 다른 값에서 시작한다.
      // 꺼진 버튼은 브라우저가 누름을 알려 주지 않아, 이 상자가 대신 받고 바깥의 onClick으로 새지 않게 막는다.
      onMouseDown={(event) => event.preventDefault()}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.stopPropagation();
      }}
      // 상자의 모서리를 물려받아, 알약 모양인 테마에서도 가리킨 바탕이 테두리 밖으로 나가지 않는다.
      className={cn(
        "flex shrink-0 cursor-not-allowed flex-col self-stretch overflow-hidden rounded-[inherit]",
        // line은 높이가 글에서 정해진다. 상자의 위아래 여백까지 덮어 칸이 높아지지 않게 한다.
        variant === "line" ? "-my-2" : "my-0.5",
        variant === "box" && PULL_CLASS[size],
      )}
    >
      {renderButton(1)}
      {renderButton(-1)}
    </span>
  );
}
