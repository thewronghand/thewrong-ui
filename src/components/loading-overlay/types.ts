import type { HTMLAttributes, ReactNode } from "react";

export interface LoadingOverlayProps extends HTMLAttributes<HTMLDivElement> {
  /** 불러오는 중인지. `true`가 되는 즉시 내용을 누르거나 포커스할 수 없고, 덮개가 걷히면 다시 쓸 수 있다. */
  loading: boolean;
  /** 스피너 아래 문구. 빈 문자열이면 스크린리더만 "Loading"으로 읽는다. @default "Loading" */
  message?: string;
  /** 덮을 내용. 불러오는 동안에도 빈 값으로 그대로 그린다. */
  children: ReactNode;
}
