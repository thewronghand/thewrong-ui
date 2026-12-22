import {
  FloatingFocusManager,
  FloatingNode,
  FloatingPortal,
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
  useTypeahead,
  type FloatingContext,
} from "@floating-ui/react";
import { Check, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties, type HTMLProps, type ReactNode } from "react";

import { renderDefaultLink } from "@/components/_shared/default-link";
import type { RenderLink } from "@/components/_shared/render-link";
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
  const typeahead = useTypeahead(context, {
    listRef: labelsRef,
    activeIndex,
    onMatch: context.open ? setActiveIndex : undefined,
  });
  return { activeIndex, setActiveIndex, elementsRef, interactions: [listNavigation, typeahead] };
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
  setFloating: (node: HTMLElement | null) => void;
  renderLink?: RenderLink;
  className?: string;
  label?: string;
  /** 모달의 포커스 트랩이 연결을 찾을 수 없는 패널에 붙인다. */
  isTrapLayer?: boolean;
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
  const tree = useFloatingTree();
  const { activeIndex, elementsRef } = navigation;
  // 한 항목이라도 아이콘이나 체크 자리가 있으면 글자 시작 위치를 맞춘다.
  const hasCheckSlot = items.some((entry) => isMenuAction(entry) && entry.checked !== undefined);
  const hasIconSlot = items.some((entry) => isMenuAction(entry) && entry.icon);

  const renderContent = (item: MenuActionItem): ReactNode => (
    <>
      {hasCheckSlot && (
        <span aria-hidden="true" className="flex size-4 shrink-0">
          {item.checked && <Check className="size-4" />}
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
      return <div key={position} role="separator" className="my-1 h-px bg-border-subtle" />;
    }
    if (entry.type === "label") {
      return (
        <div key={position} role="presentation" className="px-2.5 pt-2 pb-1 text-xs font-medium text-fg-subtle">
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
          {renderLink({ href: entry.href, className: itemClass, tabIndex: -1, children: renderContent(entry) })}
        </div>
      );
    }

    return (
      <button
        key={position}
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
      <FloatingFocusManager
        context={context}
        modal={false}
        initialFocus={isNested ? -1 : focusPanel ? context.refs.floating : 0}
        returnFocus={!isNested}
      >
        <div
          ref={setFloating}
          style={floatingStyles}
          {...getFloatingProps()}
          {...(label ? { "aria-label": label, "aria-labelledby": undefined } : {})}
          data-focus-trap-layer={isTrapLayer || undefined}
          className={cn(
            "z-floating max-w-80 min-w-44 overflow-y-auto rounded-surface border border-border-subtle bg-bg-surface p-1 text-fg-default shadow-overlay outline-none",
            className,
          )}
        >
          {rows}
        </div>
      </FloatingFocusManager>
    </FloatingPortal>
  );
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
  children: ReactNode;
}

function SubMenu({ item, items, isActive, setElement, getParentItemProps, className, renderLink, children }: SubMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const tree = useFloatingTree();
  const nodeId = useFloatingNodeId();

  const { refs, floatingStyles, context } = useFloating<HTMLButtonElement>({
    nodeId,
    open: isOpen,
    onOpenChange: setIsOpen,
    placement: "right-start",
    whileElementsMounted: autoUpdate,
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

  return (
    <FloatingNode id={nodeId}>
      <button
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
      {isOpen && (
        <MenuPanel
          context={context}
          items={items}
          isNested
          label={item.label}
          navigation={navigation}
          getFloatingProps={getFloatingProps}
          getItemProps={getItemProps}
          floatingStyles={floatingStyles}
          setFloating={refs.setFloating}
          renderLink={renderLink}
        />
      )}
    </FloatingNode>
  );
}
