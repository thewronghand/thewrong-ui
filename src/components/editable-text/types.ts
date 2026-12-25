import type { InputProps, InputSize } from "@/components/input";

export interface EditableTextProps {
  /** 확정된 값. 빈 문자열이면 `placeholder`를 보인다. */
  value: string;
  /**
   * Enter나 포커스 이탈로 확정할 때 고친 글자를 그대로(공백 정리 없이) 받는다. 편집을 시작한 뒤 글자가 그대로면 부르지 않고 닫는다.
   *
   * Promise를 반환하면 끝날 때까지 입력칸을 읽기 전용으로 두고 기다린 뒤 닫는다. `false`를 반환하거나 reject하면
   * 고친 글자를 그대로 둔 채 편집 상태를 유지한다. 기다리는 동안은 Escape도 듣지 않는다. reject된 오류는 삼키지 않으므로(처리되지 않은 rejection으로 남는다)
   * 사용자에게 보일 안내는 호출부가 잡아서 띄운다.
   */
  onCommit: (value: string) => void | boolean | Promise<void | boolean>;
  /** 입력칸의 접근성 이름(예: "곡 제목"). 화면에 라벨이 보이지 않으므로 필수다. */
  "aria-label": string;
  /**
   * 보기 상태 버튼의 접근성 이름. 보이는 글자를 포함해야 한다(WCAG 2.5.3).
   * @default `${aria-label}: ${value 또는 placeholder}, edit`
   */
  viewLabel?: string;
  /** 값이 비었을 때 보이는 글자(예: "가수 추가"). 편집 중 빈 입력칸에도 보인다. 값이 빌 수 있으면 꼭 준다 — 없으면 누를 글자가 없다. */
  placeholder?: string;
  /** 입력할 수 있는 최대 글자 수. */
  maxLength?: number;
  /** 저장하는 동안의 잠금은 컴포넌트가 하므로 저장 상태를 여기에 묶지 않는다. `onCommit`보다 늦게 풀리면 글자로 돌아올 포커스를 잃는다. */
  disabled?: boolean;
  /**
   * 편집 중 여부를 바깥에서 제어한다. 생략하면 스스로 관리한다. 편집 중 `false`로 바꾸면 고친 글자는 확정하지 않고 버린다.
   * 마우스로 누르는 취소 버튼이라면 포커스가 먼저 떠나 확정되지 않게 `onMouseDown`에서 `preventDefault()`한다.
   */
  editing?: boolean;
  /** 편집이 시작되거나 끝날 때 새 상태로 호출한다. */
  onEditingChange?: (editing: boolean) => void;
  /** 편집 중 글자가 바뀔 때마다 부른다. 저장하지 않은 변경이 있는지 바깥에서 알아야 할 때 쓴다. 취소하면 `onEditingChange(false)`만 부른다. */
  onDraftChange?: (draft: string) => void;
  /** 입력칸을 오류 모양으로 보인다. 오류 글은 호출부가 따로 보인다. */
  hasError?: boolean;
  /** 입력칸 크기. @default "small" */
  size?: InputSize;
  /** @deprecated `size`를 쓴다. 둘 다 주면 `size`가 우선한다. */
  inputSize?: InputSize;
  /** 입력칸 바깥 컨테이너. `Input`과 같이 폭을 `containerProps={{ className: "w-48" }}`로 정한다. */
  containerProps?: InputProps["containerProps"];
  /** 보기 상태 글자(버튼)에 병합한다. 최대 폭·글자 크기·굵기를 정한다(예: `max-w-48 font-bold`). */
  className?: string;
}
