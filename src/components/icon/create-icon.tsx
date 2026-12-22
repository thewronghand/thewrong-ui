import {
  forwardRef,
  type ComponentType,
  type ForwardRefExoticComponent,
  type PropsWithoutRef,
  type RefAttributes,
} from "react";

import { ICON_NAME, ICON_NAME_RULE } from "@/theme/icons";

export type ThemedIcon<P> = ForwardRefExoticComponent<PropsWithoutRef<P> & RefAttributes<SVGSVGElement>>;

/**
 * 앱의 아이콘을 테마가 바꿀 수 있는 아이콘으로 만든다. 테마에 같은 이름의 그림이 없으면 원래 그림을 보인다.
 *
 * - 컴포넌트 밖에서 한 번만 부른다.
 * - `Drawing`은 받은 props를 `<svg>`에 넘겨야 한다. `lucide-react` 아이콘은 그대로 쓸 수 있다.
 * - 테마의 그림은 `defineTheme`의 `appIcons`에 같은 이름으로 적는다.
 *
 * @example
 * ```tsx
 * export const SkipBack = createIcon("skip-back", LucideSkipBack);
 * <SkipBack size={16} />
 * ```
 */
export function createIcon<P extends object>(name: string, Drawing: ComponentType<P>): ThemedIcon<P> {
  if (!ICON_NAME.test(name)) throw new Error(`아이콘 "${name}": ${ICON_NAME_RULE}`);
  const Icon = Drawing as ComponentType<object>;
  const Themed = forwardRef<SVGSVGElement, P>((props, ref) => <Icon {...{ "data-icon": name, ...props, ref }} />);
  Themed.displayName = `Icon(${name})`;
  return Themed;
}
