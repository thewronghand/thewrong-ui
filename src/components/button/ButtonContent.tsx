import type { ReactNode } from "react";

import type { ButtonCommonProps } from "./types";

const Spinner = () => (
  <svg
    data-icon="loader"
    className="animate-button-spinner size-button-spinner-small"
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
  >
    <circle
      className="opacity-button-spinner-track"
      cx="12"
      cy="12"
      r="10"
      stroke="currentColor"
      strokeWidth="4"
    />
    <path
      className="opacity-button-spinner-head"
      fill="currentColor"
      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
    />
  </svg>
);

/** 문장 속 글자 모양이면 아이콘을 글줄 가운데에 맞춘다. 상자 모양은 버튼이 정렬한다. */
const alignIcon = (icon: ReactNode, isInline: boolean): ReactNode =>
  isInline && icon ? <span className="inline-flex align-middle">{icon}</span> : icon;

interface ButtonContentProps extends Pick<ButtonCommonProps, "leadingIcon" | "trailingIcon"> {
  isInline: boolean;
  loading: boolean;
  children: ReactNode;
}

/** 버튼 안의 내용. 로딩 중에는 앞 아이콘 자리에 스피너를 두고 뒤 아이콘을 숨긴다. */
export function ButtonContent({ isInline, loading, leadingIcon, trailingIcon, children }: ButtonContentProps) {
  return (
    <>
      {alignIcon(loading ? <Spinner /> : leadingIcon, isInline)}
      {children}
      {!loading && alignIcon(trailingIcon, isInline)}
    </>
  );
}
