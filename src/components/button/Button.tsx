import { type ForwardedRef, forwardRef, type ReactNode } from "react";

import { slot } from "@/components/_shared/slot";
import { cn } from "@/lib/utils";

import { ButtonContent } from "./ButtonContent";
import type { ButtonBaseProps, ButtonCommonProps, ButtonLinkProps } from "./types";
import { type ClickGuard, useClickGuard } from "./use-click-guard";
import { useClickLeak } from "./use-click-leak";
import { getButtonLookClasses } from "./utils";

/** 버튼과 링크가 똑같이 쓰는 것. */
interface ElementLook {
  slotAttributes: ReturnType<typeof slot>;
  /** 상태를 더하기 전의 모양. */
  lookClasses: string;
  /** 호출부의 클래스. 맨 뒤에 합쳐 앞의 것을 이긴다. */
  className: string;
  isInline: boolean;
  disabled: boolean;
  loading: boolean;
  guard: ClickGuard;
  content: ReactNode;
}

const LOADING_CLASS = "opacity-70 cursor-wait";

interface AnchorElementProps {
  look: ElementLook;
  elementRef: ForwardedRef<HTMLAnchorElement>;
  linkProps: Omit<ButtonLinkProps, keyof ButtonCommonProps> & { disabled?: boolean };
}

/** 링크로 그린다. `<a>`에는 네이티브 disabled가 없어 모양과 포커스까지 직접 막는다. */
function AnchorElement({ look, elementRef, linkProps: { as: _as, disabled: _disabled, ...linkProps } }: AnchorElementProps) {
  const { disabled, loading, guard } = look;
  const ref = useClickLeak(guard.isBlocked, elementRef);
  return (
    <a
      {...look.slotAttributes}
      ref={ref}
      className={cn(
        look.lookClasses,
        loading && LOADING_CLASS,
        // 로딩과 연타 막기는 버튼과 같은 data-pending 클래스가 막는다.
        disabled && "pointer-events-none data-hit-test:[pointer-events:inherit]",
        guard.isBlocked && !loading && !look.isInline && "opacity-button-disabled",
        look.className,
      )}
      {...linkProps}
      aria-disabled={guard.isBlocked}
      aria-busy={loading ? true : linkProps["aria-busy"]}
      // 로딩 중에는 포커스를 유지해야 하므로 비활성일 때만 탭 순서에서 뺀다.
      tabIndex={disabled ? -1 : linkProps.tabIndex}
      onClick={guard.guardClick(linkProps.onClick)}
    >
      {look.content}
    </a>
  );
}

interface ButtonElementProps {
  look: ElementLook;
  elementRef: ForwardedRef<HTMLButtonElement>;
  buttonProps: Omit<ButtonBaseProps, keyof ButtonCommonProps>;
}

function ButtonElement({ look, elementRef, buttonProps: { type = "button", ...buttonProps } }: ButtonElementProps) {
  const { loading, guard } = look;
  // 네이티브 disabled는 클릭을 스스로 삼킨다.
  const ref = useClickLeak(guard.isPending && !look.disabled, elementRef);
  return (
    <button
      {...look.slotAttributes}
      {...buttonProps}
      ref={ref}
      type={type}
      className={cn(look.lookClasses, loading && LOADING_CLASS, look.className)}
      disabled={look.disabled}
      aria-disabled={guard.isPending ? true : buttonProps["aria-disabled"]}
      aria-busy={loading ? true : buttonProps["aria-busy"]}
      onClick={guard.guardClick(buttonProps.onClick)}
    >
      {look.content}
    </button>
  );
}

/**
 * 기본 버튼. `variant`(primary/secondary/tertiary/danger) × `appearance`(filled/outlined/transparent)
 * × `size`(mini/small/medium/large) 조합으로 표현한다.
 *
 * - `type`의 기본값은 `"button"`이다. 폼을 제출하는 버튼에는 `type="submit"`을 준다.
 * - `loading`이거나 `clickThrottleMs`로 막힌 동안에는 네이티브 `disabled` 대신 `aria-disabled`를 써서 키보드 포커스를 유지한다.
 *   `disabled`를 함께 주면 포커스가 빠지므로 로딩에는 `loading`만 준다.
 * - 저장·정산·전송 같은 **비가역 async 액션**에는 `clickThrottleMs`로 더블클릭을 막는다.
 * - 모달 푸터·모바일 등 부모 폭을 채워야 하면 `display="block"`.
 * - 시각은 버튼이지만 실제 이동이 필요하면 `as="a"` + `href`(링크로 렌더, loading/disabled 동일 동작).
 *   비활성인 링크는 눌리지 않게 `pointer-events: none`을 써서 금지 커서가 나오지 않는다. 커서가 필요하면 `cursor: not-allowed`인 요소로 감싼다.
 * - `appearance="link"`는 문장 안에 배치하며 size와 display를 무시하고 부모 글자 크기·줄높이·글꼴을 상속한다.
 *   `font-[inherit]`는 font-family만 상속하며, 글자 굵기는 기본 CSS(preflight)의 폼 컨트롤 상속 규칙을 따른다.
 *   `as="a"`는 문장 사이에서 줄바꿈되며, 기본 button은 브라우저의 인라인 블록으로 배치된다.
 * - link의 `color="inherit"`는 부모 글자색을 쓴다. 부모가 배경 대비를 확보해야 하며 그렇지 않으면 기본 variant 색을 쓴다.
 * - 포커스 링이 가려지지 않도록 버튼 사이에 최소 4px 간격을 둔다.
 * - primary 채움 버튼의 포커스 링 안쪽 띠는 표면 배경색이다. 다른 배경에서는 띠가 보일 수 있으므로 필요하면 style의 `--tw-ring-offset-color`를 배경색으로 지정한다.
 * - 크기와 색상은 `className`으로 덮어쓸 수 있다.
 *
 * @example
 * ```tsx
 * <Button onClick={save}>저장</Button>
 * <Button variant="danger" appearance="outlined" onClick={remove}>삭제</Button>
 * <Button display="block" loading={isSaving} clickThrottleMs={1000} type="submit">제출</Button>
 * <Button as="a" href="/list">목록으로</Button>
 * ```
 */
export const Button = forwardRef<
  HTMLButtonElement | HTMLAnchorElement,
  ButtonBaseProps | ButtonLinkProps
>((props, ref) => {
  const {
    variant = "primary",
    appearance = "filled",
    color,
    size = "medium",
    display = "inline",
    loading = false,
    clickThrottleMs = 0,
    leadingIcon,
    trailingIcon,
    className = "",
    children,
    ...restProps
  } = props;

  const disabled = "disabled" in props ? Boolean(props.disabled) : false;
  const guard = useClickGuard({ disabled, loading, throttleMs: clickThrottleMs });
  const { isPending, isBlocked } = guard;
  const isInline = appearance === "link";

  const look: ElementLook = {
    slotAttributes: slot("button", { variant, appearance, size, pending: isPending && !disabled }),
    lookClasses: getButtonLookClasses({ variant, appearance, color, size, display, isBlocked }),
    className,
    isInline,
    disabled,
    loading,
    guard,
    content: (
      <ButtonContent isInline={isInline} loading={loading} leadingIcon={leadingIcon} trailingIcon={trailingIcon}>
        {children}
      </ButtonContent>
    ),
  };

  if ("as" in props && props.as === "a")
    return (
      <AnchorElement
        look={look}
        elementRef={ref as ForwardedRef<HTMLAnchorElement>}
        linkProps={restProps as AnchorElementProps["linkProps"]}
      />
    );
  return (
    <ButtonElement
      look={look}
      elementRef={ref as ForwardedRef<HTMLButtonElement>}
      buttonProps={restProps as ButtonElementProps["buttonProps"]}
    />
  );
});

Button.displayName = "Button";
