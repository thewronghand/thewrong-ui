import {
  FloatingFocusManager,
  FloatingNode,
  autoUpdate,
  flip,
  offset,
  safePolygon,
  shift,
  size as floatingSize,
  useClick,
  useDismiss,
  useFloating,
  useFloatingNodeId,
  useFloatingTree,
  useHover,
  useInteractions,
  useListNavigation,
  useRole,
  useMergeRefs,
  useTypeahead,
  type FloatingContext,
  type OpenChangeReason,
} from "@floating-ui/react";
import { FloatingPortal } from "@/components/_shared/floating-portal";
import { Check, ChevronRight } from "@/components/_shared/icons";
import { useEffect, useRef, useState, type CSSProperties, type HTMLProps, type ReactNode, type RefCallback } from "react";

import { useEarlyArrowFocus } from "@/components/_shared/use-early-arrow-focus";
import { sideOf, useUntilPlaced } from "@/components/_shared/side";
import { slot } from "@/components/_shared/slot";
import { Splash } from "@/components/_shared/splash";
import { useGlide } from "@/components/_shared/use-glide";
import { renderDefaultLink } from "@/components/_shared/default-link";
import type { RenderLink } from "@/components/_shared/render-link";
import { usePresence } from "@/components/_shared/use-presence";
import { Kbd } from "@/components/kbd";
import { cn } from "@/lib/utils";

import { isMenuAction, type MenuActionItem, type MenuEntry } from "./types";

type ItemPropsGetter = (props?: HTMLProps<HTMLElement>) => Record<string, unknown>;

/** 패널 안 이동에 필요한 상태. 메뉴·하위 메뉴·컨텍스트 메뉴가 함께 쓴다. */
export function useMenuNavigation(
  context: FloatingContext,
  items: readonly MenuEntry[],
  isNested: boolean,
) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const elementsRef = useRef<Array<HTMLElement | null>>([]);
  const labelsRef = useRef<Array<string | null>>([]);
  const actions = items.filter(isMenuAction);
  labelsRef.current = actions.map((item) => item.label);
  elementsRef.current.length = actions.length;

  const listNavigation = useListNavigation(context, {
    listRef: elementsRef,
    activeIndex,
    nested: isNested,
    onNavigate: setActiveIndex,
    loop: true,
    disabledIndices: actions.flatMap((item, index) => (item.disabled ? [index] : [])),
  });
  const earlyArrow = useEarlyArrowFocus(context, { listRef: elementsRef, activeIndex, enabled: !isNested });
  const typeahead = useTypeahead(context, {
    listRef: labelsRef,
    activeIndex,
    onMatch: context.open ? setActiveIndex : undefined,
  });
  return { activeIndex, setActiveIndex, elementsRef, interactions: [earlyArrow, listNavigation, typeahead] };
}

interface MenuPanelProps {
  context: FloatingContext;
  items: readonly MenuEntry[];
  isNested?: boolean;
  /** 컨텍스트 메뉴는 여는 버튼이 없어 패널 자체에 포커스를 준다. */
  focusPanel?: boolean;
  navigation: ReturnType<typeof useMenuNavigation>;
  getFloatingProps: (props?: HTMLProps<HTMLElement>) => Record<string, unknown>;
  getItemProps: ItemPropsGetter;
  floatingStyles: CSSProperties;
  setFloating: RefCallback<HTMLElement> | null;
  renderLink?: RenderLink;
  className?: string;
  label?: string;
  /** 모달의 포커스 트랩이 연결을 찾을 수 없는 패널에 붙인다. */
  isTrapLayer?: boolean;
}

/** 여는 버튼 쪽 모서리에서 커지게 한다. 예: bottom-start는 왼쪽 위. */
function getOrigin(placement: string): string {
  const [side, align] = placement.split("-");
  const near = { top: "bottom", bottom: "top", left: "right", right: "left" }[side] ?? "center";
  const isVertical = side === "top" || side === "bottom";
  const cross = align === "start" ? (isVertical ? "left" : "top") : align === "end" ? (isVertical ? "right" : "bottom") : "center";
  return `${near} ${cross}`;
}

const ITEM_CLASS =
  "flex w-full cursor-pointer items-center gap-2.5 rounded-control-small px-2.5 py-1.5 text-left text-sm outline-none select-none";

/** 메뉴 항목을 그리는 패널. 공개 컴포넌트는 `Menu`와 `ContextMenu`다. */
export function MenuPanel({
  context,
  items,
  isNested = false,
  focusPanel = false,
  navigation,
  getFloatingProps,
  getItemProps,
  floatingStyles,
  setFloating,
  renderLink = renderDefaultLink,
  className,
  label,
  isTrapLayer = false,
}: MenuPanelProps) {
  const untilPlaced = useUntilPlaced(context);
  const tree = useFloatingTree();
  // 항목을 고르면 여는 쪽이 포커스를 먼저 돌려준다. 패널이 뒤늦게 또 돌려주면 고른 동작이 연 모달에서 포커스를 빼앗는다.
  const [hasChosen, setHasChosen] = useState(false);
  useEffect(() => {
    if (!tree) return;
    const markChosen = () => setHasChosen(true);
    tree.events.on("menu-close", markChosen);
    return () => tree.events.off("menu-close", markChosen);
  }, [tree]);
  useEffect(() => {
    if (context.open) setHasChosen(false);
  }, [context.open]);
  const { activeIndex, elementsRef } = navigation;
  const glideRef = useGlide("y", () => {
    const picked = activeIndex === null ? null : elementsRef.current[activeIndex];
    // 고를 수 없는 항목은 짚어도 짚은 것으로 보이지 않는다.
    return picked?.getAttribute("aria-disabled") === "true" ? null : picked;
  }, { isPaused: !context.open });
  const setPanel = useMergeRefs([setFloating, glideRef]);
  // 한 항목이라도 아이콘이나 체크 자리가 있으면 글자 시작 위치를 맞춘다.
  const hasCheckSlot = items.some((entry) => isMenuAction(entry) && entry.checked !== undefined);
  const hasIconSlot = items.some((entry) => isMenuAction(entry) && entry.icon);

  const renderContent = (item: MenuActionItem): ReactNode => (
    <>
      {hasCheckSlot && (
        <span aria-hidden="true" className="flex size-4 shrink-0">
          <Check className={cn("size-4 transition-[scale,opacity] motion-reduce:transition-none", !item.checked && "scale-50 opacity-0")} />
        </span>
      )}
      {hasIconSlot && (
        <span aria-hidden="true" className="flex size-4 shrink-0 [&_svg]:size-4">{item.icon}</span>
      )}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate">{item.label}</span>
        {item.description && <span className="text-xs text-fg-subtle">{item.description}</span>}
      </span>
      {item.shortcut && <Kbd keys={item.shortcut} size="mini" className="ml-4 shrink-0" />}
      {item.children && <ChevronRight aria-hidden="true" className="-mr-1 size-4 shrink-0 text-icon-secondary" />}
    </>
  );

  let actionIndex = -1;
  const rows = items.map((entry, position) => {
    if (entry.type === "separator") {
      return <div key={position} {...slot("menu-separator")} role="separator" className="my-1 h-px bg-border-subtle" />;
    }
    if (entry.type === "label") {
      return (
        <div key={position} {...slot("menu-label")} role="presentation" className="px-2.5 pt-2 pb-1 text-xs font-medium text-fg-subtle">
          {entry.label}
        </div>
      );
    }
    actionIndex += 1;
    const index = actionIndex;
    const isActive = activeIndex === index;
    const itemClass = cn(
      ITEM_CLASS,
      entry.disabled
        ? "cursor-not-allowed text-fg-disabled"
        : entry.isDanger
          ? cn("text-error-fg", isActive && "bg-error-subtle")
          : cn("text-fg-default", isActive && "bg-bg-subtle"),
    );
    const itemSlot = slot("menu-item", { danger: entry.isDanger, checked: entry.checked, disabled: entry.disabled });
    const setElement = (node: HTMLElement | null) => {
      elementsRef.current[index] = node;
    };

    if (entry.children && !entry.disabled) {
      return (
        <SubMenu
          key={position}
          item={entry}
          items={entry.children}
          isActive={isActive}
          setElement={setElement}
          getParentItemProps={getItemProps}
          className={itemClass}
          renderLink={renderLink}
          isParentOpen={context.open}
        >
          {renderContent(entry)}
        </SubMenu>
      );
    }

    const isCheckable = entry.checked !== undefined;
    const itemProps = getItemProps({
      tabIndex: isActive ? 0 : -1,
      onClick: (event) => {
        if (entry.disabled) {
          event.preventDefault();
          return;
        }
        if (isCheckable) {
          entry.onCheckedChange?.(!entry.checked);
          return;
        }
        tree?.events.emit("menu-close");
        entry.onSelect?.();
      },
    });

    if (entry.href !== undefined && !entry.disabled) {
      // 역할과 포커스는 바깥 요소가 갖고, 고르면 안의 링크를 눌러 라우터·새 탭 동작을 링크에 맡긴다.
      return (
        <div
          key={position}
          {...itemProps}
          ref={setElement}
          role="menuitem"
          onKeyDown={(event) => {
            (itemProps.onKeyDown as ((e: typeof event) => void) | undefined)?.(event);
            if (event.key !== "Enter" && event.key !== " ") return;
            event.preventDefault();
            event.currentTarget.querySelector("a")?.click();
          }}
          className="outline-none [&>a]:no-underline"
        >
          {renderLink({ ...itemSlot, href: entry.href, className: itemClass, tabIndex: -1, children: renderContent(entry) })}
        </div>
      );
    }

    return (
      <button
        key={position}
        {...itemSlot}
        type="button"
        {...itemProps}
        ref={setElement}
        role={isCheckable ? "menuitemcheckbox" : "menuitem"}
        aria-checked={isCheckable ? entry.checked : undefined}
        aria-disabled={entry.disabled || undefined}
        className={itemClass}
      >
        {renderContent(entry)}
      </button>
    );
  });

  return (
    <FloatingPortal>
      <Splash of="menu" side={sideOf(context.placement)} panel={context.refs.floating} isShown={context.open} className="z-floating" style={floatingStyles} />
      <FloatingFocusManager
        context={context}
        // 닫히는 애니메이션을 기다리지 않고 포커스를 바로 돌려준다.
        disabled={!context.open}
        modal={false}
        initialFocus={isNested ? -1 : focusPanel ? context.refs.floating : 0}
        returnFocus={!isNested && !hasChosen}
      >
        <div
          {...slot("menu", { side: sideOf(context.placement) })}
          {...untilPlaced}
          ref={setPanel}
          style={{ ...floatingStyles, transformOrigin: getOrigin(context.placement) }}
          {...getFloatingProps()}
          {...(label ? { "aria-label": label, "aria-labelledby": undefined } : {})}
          data-focus-trap-layer={isTrapLayer || undefined}
          className={cn(
            "ui-scrollbar ui-motion-pop z-floating max-w-80 min-w-44 overflow-y-auto rounded-surface border border-border-subtle bg-bg-surface p-1 text-fg-default shadow-overlay outline-none",
            className,
          )}
        >
          {rows}
        </div>
      </FloatingFocusManager>
    </FloatingPortal>
  );
}

/**
 * 메뉴를 닫은 ESC가 메뉴를 담은 모달까지 닫지 않게 한다. 대화상자는 `window`에서 ESC를 들으므로 `document`에서 멈춘다.
 * 더 일찍 멈추면, 메뉴를 감싼 `Tooltip`이 마우스를 올려 떠 있을 때 같은 ESC에 닫히지 못하고 남는다.
 */
export function keepEscapeFromDialogs(event: Event | undefined, reason: OpenChangeReason | undefined) {
  if (!event || reason !== "escape-key") return;
  if (event.currentTarget === document) {
    event.stopPropagation();
    return;
  }
  const stop = (reached: Event) => {
    if (reached === event) reached.stopPropagation();
  };
  document.addEventListener("keydown", stop, { once: true });
}

/** 패널이 화면보다 길면 화면 안에서 스크롤한다. */
export const menuMaxHeight = floatingSize({
  padding: 8,
  apply({ availableHeight, elements }) {
    elements.floating.style.maxHeight = `${Math.max(120, availableHeight)}px`;
  },
});

interface SubMenuProps {
  item: MenuActionItem;
  items: readonly MenuEntry[];
  isActive: boolean;
  setElement: (node: HTMLElement | null) => void;
  getParentItemProps: ItemPropsGetter;
  className: string;
  renderLink: RenderLink;
  isParentOpen: boolean;
  children: ReactNode;
}

function SubMenu({ item, items, isActive, setElement, getParentItemProps, className, renderLink, isParentOpen, children }: SubMenuProps) {
  const [wantsOpen, setIsOpen] = useState(false);
  // 부모와 함께 닫힌다.
  const isOpen = wantsOpen && isParentOpen;
  useEffect(() => {
    if (!isParentOpen) setIsOpen(false);
  }, [isParentOpen]);
  const tree = useFloatingTree();
  const nodeId = useFloatingNodeId();

  const { refs, floatingStyles, context } = useFloating<HTMLButtonElement>({
    nodeId,
    open: isOpen,
    onOpenChange: setIsOpen,
    placement: "right-start",
    whileElementsMounted: autoUpdate,
    transform: false,
    middleware: [offset({ mainAxis: 2, alignmentAxis: -5 }), flip({ padding: 8 }), shift({ padding: 8 }), menuMaxHeight],
  });
  const navigation = useMenuNavigation(context, items, true);
  const hover = useHover(context, { delay: { open: 75 }, handleClose: safePolygon({ blockPointerEvents: true }) });
  // 마우스는 올려 두면 열리므로 클릭으로 다시 닫히지 않게 한다. 터치에서는 누르면 열린다.
  const click = useClick(context, { event: "mousedown", toggle: false, ignoreMouse: true });
  const role = useRole(context, { role: "menu" });
  const dismiss = useDismiss(context, { bubbles: true });
  const { getReferenceProps, getFloatingProps, getItemProps } = useInteractions([
    hover,
    click,
    role,
    dismiss,
    ...navigation.interactions,
  ]);

  // 형제 하위 메뉴가 열리면 닫는다.
  useEffect(() => {
    if (!tree) return;
    const handleOpen = (openedId: string) => {
      const opened = tree.nodesRef.current.find((node) => node.id === openedId);
      const self = tree.nodesRef.current.find((node) => node.id === nodeId);
      if (openedId !== nodeId && opened?.parentId === self?.parentId) setIsOpen(false);
    };
    tree.events.on("menu-open", handleOpen);
    return () => tree.events.off("menu-open", handleOpen);
  }, [tree, nodeId]);
  useEffect(() => {
    if (isOpen) tree?.events.emit("menu-open", nodeId);
  }, [isOpen, tree, nodeId]);

  const presence = usePresence(isOpen);
  const setFloating = useMergeRefs([refs.setFloating, presence.ref]);

  return (
    <FloatingNode id={nodeId}>
      <button
        {...slot("menu-item", { danger: item.isDanger, checked: item.checked, disabled: item.disabled })}
        type="button"
        ref={(node) => {
          refs.setReference(node);
          setElement(node);
        }}
        {...getReferenceProps(getParentItemProps({ tabIndex: isActive ? 0 : -1 }) as HTMLProps<HTMLButtonElement>)}
        role="menuitem"
        className={cn(className, isOpen && "bg-bg-subtle")}
      >
        {children}
      </button>
      {presence.isMounted && (
        <MenuPanel
          context={context}
          items={items}
          isNested
          label={item.label}
          navigation={navigation}
          getFloatingProps={getFloatingProps}
          getItemProps={getItemProps}
          floatingStyles={floatingStyles}
          setFloating={setFloating}
          renderLink={renderLink}
        />
      )}
    </FloatingNode>
  );
}
