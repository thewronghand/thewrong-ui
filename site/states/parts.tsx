import { Button } from "@thewrong/ui/button";
import { Icon } from "@thewrong/ui/icon";
import { useState, type ReactNode } from "react";

/** 눌러도 상태가 바뀌지 않게 하는 빈 처리. */
export const idle = () => {};
/** 저절로 사라지는 것이 보이는 시간(ms). 사진 비교가 연 채로 모든 테마를 찍는 동안 남아 있어야 한다. */
export const LASTING = 5000;

export const PAIR = [{ value: "bag", label: "Bag" }, { value: "mug", label: "Mug" }];
/** 고른 것, 비활성, 보통이 함께 보이는 목록. */
export const OPTIONS = [...PAIR, { value: "pen", label: "Pen", disabled: true }, { value: "cap", label: "Cap" }];
export const PLUS = <Icon name="plus" size={16} />;

/** 떠서 열리는 것을 여는 버튼. `children`에 열림 상태를 넘긴다. */
export function Opener({ label = "Open", children }: { label?: string; children: (overlay: { open: boolean; onOpenChange: (open: boolean) => void }, close: () => void) => ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Button size="small" variant="tertiary" onClick={() => setIsOpen(true)}>{label}</Button>
      {children({ open: isOpen, onOpenChange: setIsOpen }, () => setIsOpen(false))}
    </>
  );
}

export const trigger = <Button size="small" variant="tertiary">Open</Button>;
/** 여러 컴포넌트에서 같은 까닭으로 보여 주지 않는 것. */
export const REASON = {
  open: "여는 버튼을 눌러 본다",
  behavior: "모양이 아니라 동작만 바꾼다",
  notCheckbox: "네이티브 타입이 받을 뿐 체크하는 입력이 아니라 모양이 없다",
  tag: "HTML 태그만 바꾸고 모양은 같다",
  mobile: "좁은 화면에서 여는 방식만 바꾼다",
};
