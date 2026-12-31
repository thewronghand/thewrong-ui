import type { ComponentProps, ReactNode } from "react";

import type { Button } from "@/components/button";

export type ActionToastTone = "warning" | "info" | "danger";

type ButtonVisualProps = Partial<
  Pick<
    ComponentProps<typeof Button>,
    "variant" | "appearance" | "size" | "leadingIcon" | "trailingIcon"
  >
>;

export interface ActionToastButton extends ButtonVisualProps {
  label: ReactNode;
  /** 화면에 보이는 라벨 대신 스크린 리더에 전달할 버튼 이름. */
  ariaLabel?: string;
  /**
   * 클릭 시 호출. 호출 후 토스트는 자동으로 닫힌다.
   * 닫지 않고 유지하려면 `closeOnClick: false`.
   *
   * 콜백이 입력값(prompt/textarea)을 인자로 받음. input이 없으면 빈 문자열.
   */
  onClick: (inputValue: string) => void;
  closeOnClick?: boolean;
  disabled?: boolean;
}

export type ActionToastInput =
  | { type: "text"; placeholder?: string; defaultValue?: string }
  | {
      type: "textarea";
      placeholder?: string;
      defaultValue?: string;
      rows?: number;
    };
