import { createContext, useContext, useEffect, useId } from "react";

/**
 * `Field`가 안쪽 컨트롤·메시지와 라벨을 잇는 통로.
 * 컨트롤이 자기 id를 올려 보내면 `Field`의 `<label for>`가 그 id를 가리키고,
 * `FieldMessage`가 올린 id는 컨트롤의 `aria-describedby`로 내려간다.
 */
export interface FieldContextValue {
  /** 컨트롤의 id를 등록하고 해제 함수를 돌려준다. 첫 컨트롤이 라벨과 연결된다. */
  registerControl: (id: string) => () => void;
  registerMessage: (id: string) => () => void;
  /** 안쪽 FieldMessage들의 id. 없으면 undefined. */
  messageIds: string | undefined;
}

export const FieldContext = createContext<FieldContextValue | null>(null);

interface UseFieldControlOptions {
  id?: string;
  /** 컨트롤이 직접 그리는 라벨. */
  label?: string;
  /** 라벨이 지금 화면에 있는지. 없으면 보조기술에는 aria-label로 전달한다. */
  isLabelVisible?: boolean;
  /** 컨트롤이 직접 그리는 도움말이 있는지. */
  hasHelp?: boolean;
  hasError?: boolean;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: React.AriaAttributes["aria-invalid"];
}

/**
 * 폼 컨트롤의 id와 라벨·도움말·오류 aria 속성을 한 번에 만든다.
 * 호출부가 넘긴 id와 aria 속성이 항상 우선하고, 설명은 합친다.
 */
export function useFieldControl({
  id,
  label,
  isLabelVisible = Boolean(label),
  hasHelp = false,
  hasError = false,
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
}: UseFieldControlOptions) {
  const field = useContext(FieldContext);
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const helpId = `${controlId}-help`;

  const registerControl = field?.registerControl;
  useEffect(() => registerControl?.(controlId), [registerControl, controlId]);

  const isNamed = Boolean(ariaLabel || ariaLabelledBy);
  const describedBy = [ariaDescribedBy, hasHelp && helpId, field?.messageIds]
    .filter(Boolean)
    .join(" ");

  return {
    helpId,
    controlProps: {
      id: controlId,
      // Field 안에서는 Field의 라벨이 이름이므로 숨은 자체 라벨로 덮지 않는다.
      "aria-label":
        ariaLabel ?? (label && !isLabelVisible && !isNamed && !field ? label : undefined),
      "aria-labelledby": ariaLabelledBy,
      "aria-describedby": describedBy || undefined,
      "aria-invalid": ariaInvalid ?? (hasError || undefined),
    },
  };
}
