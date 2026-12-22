import { createContext, forwardRef, useContext, type ComponentPropsWithoutRef, type MouseEventHandler, type ReactNode } from "react";

import { slot } from "@/components/_shared/slot";
import { renderDefaultLink } from "@/components/_shared/default-link";
import type { RenderLink } from "@/components/_shared/render-link";
import { cn } from "@/lib/utils";

interface ListContextValue {
  size: "small" | "medium";
  isDivided: boolean;
}

const ListContext = createContext<ListContextValue>({ size: "medium", isDivided: false });

export interface ListProps extends ComponentPropsWithoutRef<"ul"> {
  /** `ListItem`들. */
  children: ReactNode;
  /** @default "medium" */
  size?: "small" | "medium";
  /** 항목 사이 선. @default false */
  isDivided?: boolean;
}

/**
 * 같은 종류의 항목을 세로로 늘어놓는 목록. 열이 여러 개면 `Table`, 이름과 값의 쌍이면 `DescriptionList`를 쓴다.
 *
 * @example
 * ```tsx
 * <List isDivided>
 *   {users.map((user) => (
 *     <ListItem key={user.id} leading={<Avatar name={user.name} />} description={user.email} href={`/users/${user.id}`}
 *       trailing={<IconButton aria-label={`${user.name} 삭제`}><Trash2 /></IconButton>}>
 *       {user.name}
 *     </ListItem>
 *   ))}
 * </List>
 * ```
 */
export const List = forwardRef<HTMLUListElement, ListProps>(
  ({ size = "medium", isDivided = false, className, ...props }, ref) => (
    <ListContext.Provider value={{ size, isDivided }}>
      <ul {...slot("list", { size, divided: isDivided })} role="list" {...props} ref={ref} className={cn("flex min-w-0 flex-col", className)} />
    </ListContext.Provider>
  ),
);

List.displayName = "List";

export interface ListItemProps extends Omit<ComponentPropsWithoutRef<"li">, "onClick"> {
  /** 첫 줄. */
  children: ReactNode;
  /** 둘째 줄. */
  description?: ReactNode;
  /** 왼쪽 아이콘·아바타. */
  leading?: ReactNode;
  /** 오른쪽 글자·버튼. 항목의 링크·버튼 밖에 놓이므로 따로 눌린다. */
  trailing?: ReactNode;
  /** 항목을 링크로 만든다. */
  href?: string;
  /** 항목을 버튼으로 만든다. `href`와 함께 주면 링크의 클릭 콜백이다. */
  onClick?: MouseEventHandler<HTMLElement>;
  /** 고른 항목 표시. @default false */
  isSelected?: boolean;
  /** @default false */
  disabled?: boolean;
  /** 라우터 링크로 그린다. */
  renderLink?: RenderLink;
}

/** `List`의 항목. `href`나 `onClick`이 없으면 누를 수 없는 글자다. */
export const ListItem = forwardRef<HTMLLIElement, ListItemProps>(
  (
    { children, description, leading, trailing, href, onClick, isSelected = false, disabled = false, renderLink = renderDefaultLink, className, ...props },
    ref,
  ) => {
    const { size, isDivided } = useContext(ListContext);
    const isInteractive = href !== undefined || onClick !== undefined;
    const bodyClass = cn(
      "flex min-w-0 flex-1 items-center gap-3 rounded-control-medium text-left",
      size === "small" ? "px-2 py-1.5" : "px-3 py-2.5",
      isInteractive && "outline-none focus-visible:ring-button focus-visible:ring-inset focus-visible:ring-focus-primary",
      isInteractive && (disabled ? "cursor-not-allowed" : "cursor-pointer"),
    );
    const body = (
      <>
        {leading && <span className="flex shrink-0 items-center text-icon-secondary [&>svg]:size-5">{leading}</span>}
        <span className="flex min-w-0 flex-1 flex-col">
          <span className={cn("truncate text-sm", isSelected && "font-medium")}>{children}</span>
          {description && (
            <span className={cn("truncate text-xs", disabled ? "text-fg-disabled" : "text-fg-muted")}>{description}</span>
          )}
        </span>
      </>
    );

    let main = <div className={bodyClass}>{body}</div>;
    if (href !== undefined && !disabled) {
      main = (
        <>
          {renderLink({
            href,
            className: bodyClass,
            children: body,
            onClick,
            ...(isSelected ? { "aria-current": "page" as const } : {}),
          })}
        </>
      );
    } else if (isInteractive) {
      main = (
        <button type="button" disabled={disabled} aria-current={isSelected || undefined} onClick={onClick} className={bodyClass}>
          {body}
        </button>
      );
    }

    return (
      <li
        {...slot("list-item", { size, interactive: isInteractive, selected: isSelected, disabled })}
        {...props}
        ref={ref}
        className={cn(
          "flex min-w-0 items-center",
          isDivided ? "border-b border-border-subtle last:border-b-0" : "rounded-control-medium",
          disabled ? "text-fg-disabled" : "text-fg-default",
          isSelected ? "bg-primary-subtle" : isInteractive && !disabled && "transition-colors hover:bg-bg-subtle",
          className,
        )}
      >
        {main}
        {trailing && <div className="flex shrink-0 items-center gap-1 pr-3 text-sm text-fg-muted">{trailing}</div>}
      </li>
    );
  },
);

ListItem.displayName = "ListItem";
