import { Plus } from "@/components/_shared/icons";
import { forwardRef, useEffect, useId, useRef, type ComponentPropsWithoutRef, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";

import { slot } from "@/components/_shared/slot";
import { useControllable } from "@/components/_shared/use-controllable";
import { usePresence } from "@/components/_shared/use-presence";
import { cn } from "@/lib/utils";

export interface SpeedDialAction {
  /** 동작 이름. 버튼 옆에 글자로도 보인다. */
  label: string;
  icon: ReactNode;
  onSelect: () => void;
  disabled?: boolean;
}

export interface SpeedDialProps extends Omit<ComponentPropsWithoutRef<"div">, "children" | "onSelect"> {
  /** 여는 버튼의 이름. 예: "새로 만들기". */
  "aria-label": string;
  /** 버튼에서 가까운 순서. 3~6개가 알맞다. */
  actions: readonly SpeedDialAction[];
  /** 여는 버튼의 아이콘. @default 더하기(열리면 45도 돈다) */
  icon?: ReactNode;
  open?: boolean;
  /** @default false */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** 화면 오른쪽 아래에 고정한다. false면 부모 흐름에 둔다. @default true */
  isFixed?: boolean;
}

/**
 * 화면 구석의 둥근 버튼을 누르면 위로 펼쳐지는 빠른 동작. 모바일 화면의 주된 만들기 동작에 쓴다.
 *
 * - 동작이 하나면 펼칠 것이 없으니 `IconButton shape="circle"`로 바로 실행한다.
 * - 화면에 하나만 둔다. 목록의 마지막 줄을 가리지 않도록 본문 아래에 80px쯤 여백을 준다.
 * - 키보드: ↑·↓로 옮기고 ESC로 닫는다.
 *
 * @example
 * ```tsx
 * <SpeedDial aria-label="새로 만들기" actions={[{ label: "문서", icon: <FileText />, onSelect: createDoc }]} />
 * ```
 */
export const SpeedDial = forwardRef<HTMLDivElement, SpeedDialProps>(
  (
    { "aria-label": ariaLabel, actions, icon, open, defaultOpen = false, onOpenChange, isFixed = true, className, onKeyDown, ...props },
    ref,
  ) => {
    const [isOpen, setIsOpen] = useControllable(open, defaultOpen, onOpenChange);
    const presence = usePresence(isOpen);
    const menuId = useId();
    const rootRef = useRef<HTMLDivElement | null>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
    const openedByKeyboard = useRef(false);

    useEffect(() => {
      if (!isOpen) return;
      if (openedByKeyboard.current) itemRefs.current.find((item) => item && !item.disabled)?.focus();
      openedByKeyboard.current = false;
      const handlePointerDown = (event: PointerEvent) => {
        if (!rootRef.current?.contains(event.target as Node)) setIsOpen(false);
      };
      document.addEventListener("pointerdown", handlePointerDown);
      return () => document.removeEventListener("pointerdown", handlePointerDown);
    }, [isOpen, setIsOpen]);

    const close = () => {
      setIsOpen(false);
      triggerRef.current?.focus();
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(event);
      if (event.defaultPrevented) return;
      if (event.key === "Escape" && isOpen) {
        event.stopPropagation();
        close();
        return;
      }
      const isUp = event.key === "ArrowUp";
      if (!isUp && event.key !== "ArrowDown") return;
      event.preventDefault();
      if (!isOpen) {
        openedByKeyboard.current = true;
        setIsOpen(true);
        return;
      }
      // 여는 버튼(맨 아래)에서 위로 쌓이는 순서.
      const ring = [triggerRef.current, ...itemRefs.current].filter(
        (element): element is HTMLButtonElement => element !== null && element !== undefined && !element.disabled,
      );
      const index = ring.indexOf(document.activeElement as HTMLButtonElement);
      ring[(index + (isUp ? 1 : -1) + ring.length) % ring.length]?.focus();
    };

    return (
      <div
        {...slot("speed-dial")}
        {...props}
        ref={(node) => {
          rootRef.current = node;
          if (typeof ref === "function") ref(node);
          else if (ref) ref.current = node;
        }}
        onKeyDown={handleKeyDown}
        className={cn(
          "inline-flex flex-col items-end",
          isFixed ? "fixed right-6 bottom-[max(1.5rem,env(safe-area-inset-bottom))] z-30" : "relative",
          className,
        )}
      >
        {presence.isMounted && (
          <div ref={presence.ref} id={menuId} role="menu" aria-label={ariaLabel} className="absolute right-1 bottom-full mb-3 flex flex-col-reverse items-end gap-3">
            {actions.map((action, index) => (
              <button
                key={action.label}
                type="button"
                role="menuitem"
                tabIndex={-1}
                ref={(node) => {
                  itemRefs.current[index] = node;
                }}
                disabled={action.disabled}
                onClick={() => {
                  close();
                  action.onSelect();
                }}
                style={{ "--motion-delay": `${index * 30}ms` } as CSSProperties}
                className="ui-motion-rise group flex origin-right cursor-pointer items-center gap-3 whitespace-nowrap outline-none disabled:cursor-not-allowed"
              >
                <span {...slot("speed-dial-label")} className="rounded-tooltip bg-bg-tooltip px-2 py-1 text-xs text-fg-tooltip shadow-tooltip">{action.label}</span>
                <span {...slot("speed-dial-action")} className="flex size-12 items-center justify-center rounded-circle border border-border-subtle bg-bg-surface text-fg-default shadow-overlay transition-[background-color,scale] group-hover:bg-bg-subtle group-active:scale-95 motion-reduce:transition-none group-focus-visible:ring-button group-focus-visible:ring-focus-primary group-disabled:text-fg-disabled [&_svg]:size-5">
                  {action.icon}
                </span>
              </button>
            ))}
          </div>
        )}
        <button
          {...slot("speed-dial-trigger", { open: isOpen })}
          ref={triggerRef}
          type="button"
          aria-label={ariaLabel}
          aria-haspopup="menu"
          aria-expanded={isOpen}
          aria-controls={isOpen ? menuId : undefined}
          onClick={(event) => {
            // detail이 0이면 Enter·Space로 누른 것이다.
            openedByKeyboard.current = event.detail === 0;
            setIsOpen(!isOpen);
          }}
          className="flex size-14 cursor-pointer items-center justify-center rounded-circle bg-primary text-fg-on-primary shadow-overlay outline-none transition-[background-color,scale] hover:bg-primary-hover active:scale-95 motion-reduce:transition-none focus-visible:ring-button focus-visible:ring-focus-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg-surface active:bg-primary-active [&_svg]:size-6"
        >
          {icon ?? (
            <Plus aria-hidden="true" className={cn("transition-transform motion-reduce:transition-none", isOpen && "rotate-45")} />
          )}
        </button>
      </div>
    );
  },
);

SpeedDial.displayName = "SpeedDial";
