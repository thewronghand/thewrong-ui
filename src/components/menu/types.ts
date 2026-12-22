import type { ReactNode } from "react";

export interface MenuActionItem {
  type?: "item";
  /** 항목 글자. 글자를 쳐서 찾을 때도 쓴다. */
  label: string;
  icon?: ReactNode;
  /** 둘째 줄 설명. */
  description?: ReactNode;
  /** 오른쪽 끝 단축키 표시. 예: `"mod+d"`. 표시만 하며 키는 처리하지 않는다. */
  shortcut?: string;
  disabled?: boolean;
  /** 삭제처럼 되돌리기 어려운 동작을 빨간색으로 보인다. */
  isDanger?: boolean;
  /** 누르면 실행하고 메뉴를 닫는다. */
  onSelect?: () => void;
  /** 링크 항목으로 만든다. */
  href?: string;
  /** 지정하면 켜고 끄는 항목이 된다. 눌러도 메뉴가 닫히지 않는다. */
  checked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  /** 하위 메뉴. */
  children?: readonly MenuEntry[];
}

export interface MenuSeparator {
  type: "separator";
}

export interface MenuLabel {
  type: "label";
  /** 아래 항목들의 제목. 누를 수 없다. */
  label: string;
}

export type MenuEntry = MenuActionItem | MenuSeparator | MenuLabel;

/** 구분선·제목이 아닌, 누를 수 있는 항목인지. */
export const isMenuAction = (entry: MenuEntry): entry is MenuActionItem =>
  entry.type === undefined || entry.type === "item";
