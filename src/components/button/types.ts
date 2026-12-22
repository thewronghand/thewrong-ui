import type { ComponentPropsWithoutRef, ReactNode } from "react";

import type { CustomVariant } from "@/theme";

/** 테마가 `variants.button`으로 더한 이름도 쓸 수 있다. */
export type ButtonVariant = "primary" | "secondary" | "tertiary" | "danger" | CustomVariant<"button">;
export type ButtonAppearance = "filled" | "outlined" | "transparent" | "link";
export type ButtonSize = "mini" | "small" | "medium" | "large";
export type ButtonDisplay = "inline" | "block";

export interface ButtonCommonProps {
  /** 색 역할. 되돌릴 수 없는 작업은 danger. @default "primary" */
  variant?: ButtonVariant;
  /** 채움 정도. @default "filled" */
  appearance?: ButtonAppearance;
  /** link에서만 부모 글자색을 상속한다. 부모는 배경 대비를 확보해야 하며, 필요하면 기본 variant 색을 사용한다. */
  color?: "inherit";
  /** link 모양에서는 크기 대신 부모의 글자 크기·줄높이·글꼴을 상속한다. 굵기는 기본 CSS의 폼 컨트롤 상속 규칙을 따른다. @default "medium" */
  size?: ButtonSize;
  /** link 모양에서는 block도 무시하고 문장 안에 배치한다. @default "inline" */
  display?: ButtonDisplay;
  /** 스피너를 보이고 클릭과 제출을 막는다. 키보드 포커스는 유지한다. @default false */
  loading?: boolean;
  /** 클릭 후 N ms 동안 추가 클릭 무시 — 더블클릭 방지. @default 0 */
  clickThrottleMs?: number;
  /** 글자 앞 아이콘. 로딩 중에는 스피너로 바뀐다. */
  leadingIcon?: ReactNode;
  /** 글자 뒤 아이콘. 로딩 중에는 숨긴다. */
  trailingIcon?: ReactNode;
}

export interface ButtonBaseProps
  extends Omit<ComponentPropsWithoutRef<"button">, "color">,
    ButtonCommonProps {
  /** 폼을 제출하려면 "submit"을 준다. @default "button" */
  type?: "button" | "submit" | "reset";
}

export interface ButtonLinkProps
  extends Omit<ComponentPropsWithoutRef<"a">, "color">,
    ButtonCommonProps {
  /** 링크로 그린다. `href`와 함께 준다. */
  as: "a";
}

export type ButtonProps = ButtonBaseProps | ButtonLinkProps;
