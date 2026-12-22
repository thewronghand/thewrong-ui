import type { ReactNode } from "react";

export interface TabItem<V extends string> {
  value: V;
  label: ReactNode;
  content: ReactNode;
  disabled?: boolean;
}

export interface TabsProps<V extends string> {
  /** 탭과 패널 목록. */
  items: readonly TabItem<V>[];
  /** 활성 항목에 없으면 첫 활성 탭을 표시하며 콜백은 호출하지 않는다. 부모에서 값을 맞춘다. */
  value?: V;
  /** 제어하지 않을 때 처음 선택할 탭. */
  defaultValue?: V;
  /** 탭을 고르면 그 값으로 호출한다. */
  onValueChange?: (value: V) => void;
  /** 비선택 패널도 숨긴 채 마운트를 유지한다. 숨긴 폼 필드는 제출·검증에 남으므로 제외하려면 비활성화하거나 기본 언마운트를 사용한다. 기본 false. */
  keepMounted?: boolean;
  /** auto는 화살표·Home·End 이동 시 선택하고 manual은 Enter 또는 Space로 선택한다. 기본 auto. */
  activation?: "auto" | "manual";
  /** 탭 목록의 접근성 이름. */
  "aria-label"?: string;
  /** 탭 목록 이름으로 쓸 요소의 id. */
  "aria-labelledby"?: string;
  /** 바깥 요소에 병합하는 클래스. */
  className?: string;
}
