import {
  Children,
  forwardRef,
  useEffect,
  useState,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";

import { slot } from "@/components/_shared/slot";
import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";

import { getInitials } from "./initials";

export type AvatarSize = "mini" | "small" | "medium" | "large";

const SIZE_CLASS: Record<AvatarSize, string> = {
  mini: "size-6 text-[10px]",
  small: "size-8 text-xs",
  medium: "size-10 text-sm",
  large: "size-14 text-lg",
};

export interface AvatarProps extends Omit<ComponentPropsWithoutRef<"span">, "children"> {
  /** 사람이나 대상의 이름. 접근성 이름과 이미지가 없을 때의 글자로 쓴다. */
  name: string;
  /** 이미지 주소. 없거나 불러오지 못하면 이름 글자를 보인다. */
  src?: string | null;
  /** 이름 글자 대신 보일 아이콘. */
  icon?: ReactNode;
  /** @default "medium" */
  size?: AvatarSize;
  /** 사람은 circle, 팀·앱은 square. @default "circle" */
  shape?: "circle" | "square";
  /** 오른쪽 아래에 얹는 표시. `StatusDot` 등. */
  indicator?: ReactNode;
}

/**
 * 사람이나 팀을 나타내는 이미지. 이미지가 없으면 이름에서 뽑은 글자를 보인다.
 *
 * - 바로 옆에 이름이 글자로 있으면 두 번 읽히지 않도록 `aria-hidden`을 준다.
 * - 여러 명은 `AvatarGroup`으로 겹쳐 놓는다.
 *
 * @example
 * ```tsx
 * <Avatar name="홍길동" src={user.photoUrl} />
 * ```
 */
export const Avatar = forwardRef<HTMLSpanElement, AvatarProps>(
  ({ name, src, icon, size = "medium", shape = "circle", indicator, className, ...props }, ref) => {
    const [failedSrc, setFailedSrc] = useState<string | null>(null);
    useEffect(() => setFailedSrc(null), [src]);
    const shapeClass = shape === "circle" ? "rounded-circle" : "rounded-control-medium";
    const hasImage = Boolean(src) && failedSrc !== src;
    return (
      <span
        {...slot("avatar", { size, shape })}
        role="img"
        aria-label={name}
        {...props}
        ref={ref}
        className={cn(
          "relative inline-flex shrink-0 items-center justify-center bg-primary-subtle font-medium text-primary-fg select-none",
          SIZE_CLASS[size],
          shapeClass,
          className,
        )}
      >
        {hasImage ? (
          <img
            src={src ?? undefined}
            alt=""
            onError={() => setFailedSrc(src ?? null)}
            className="size-full rounded-[inherit] object-cover"
          />
        ) : (
          <span aria-hidden="true" className="flex [&_svg]:size-[1.4em]">{icon ?? getInitials(name, shape === "square")}</span>
        )}
        {indicator && (
          <span className="absolute right-0 bottom-0 flex rounded-circle ring-2 ring-bg-surface">{indicator}</span>
        )}
      </span>
    );
  },
);

Avatar.displayName = "Avatar";

export interface AvatarGroupProps extends ComponentPropsWithoutRef<"div"> {
  /** `Avatar`들. size는 하나로 맞춘다. */
  children: ReactNode;
  /** 이 수를 넘는 사람은 "+N"으로 줄인다. */
  max?: number;
  /** "+N"의 크기. 안의 Avatar와 같게 준다. @default "medium" */
  size?: AvatarSize;
}

/**
 * 겹쳐 놓은 Avatar 묶음. `aria-label`로 묶음의 이름을 준다("참여자").
 *
 * @example
 * ```tsx
 * <AvatarGroup aria-label="참여자" max={3} size="small">
 *   {users.map((user) => <Avatar key={user.id} size="small" name={user.name} />)}
 * </AvatarGroup>
 * ```
 */
export const AvatarGroup = forwardRef<HTMLDivElement, AvatarGroupProps>(
  ({ children, max, size = "medium", className, ...props }, ref) => {
    const messages = useMessages();
    const avatars = Children.toArray(children);
    const visible = max === undefined ? avatars : avatars.slice(0, max);
    const hiddenCount = avatars.length - visible.length;
    return (
      <div
        {...slot("avatar-group")}
        role="group"
        {...props}
        ref={ref}
        className={cn(
          "flex items-center [&>*]:ring-2 [&>*]:ring-bg-surface [&>*:not(:first-child)]:-ml-2",
          className,
        )}
      >
        {visible}
        {hiddenCount > 0 && (
          <span
            {...slot("avatar-count", { size })}
            role="img"
            aria-label={messages.moreAvatars(hiddenCount)}
            className={cn(
              "relative inline-flex shrink-0 items-center justify-center rounded-circle bg-bg-muted font-medium text-fg-default",
              SIZE_CLASS[size],
            )}
          >
            <span aria-hidden="true">+{hiddenCount}</span>
          </span>
        )}
      </div>
    );
  },
);

AvatarGroup.displayName = "AvatarGroup";
