import type { KeyboardEvent, ReactNode, RefObject } from "react";

import { Input } from "@/components/input";
import { Textarea } from "@/components/textarea";

import { SheetActions, SheetMessage, type SheetSize } from "./sheet-parts";
import type { ActionToastButton, ActionToastInput } from "./types";

/** 어떻게 놓든 시트에 들어가는 것. */
export interface SheetContentProps {
  size: SheetSize;
  /** 시트의 `aria-describedby`가 가리키는 글자의 id. */
  messageId: string;
  message: ReactNode;
  icon: ReactNode;
  actions: ActionToastButton[];
  onAction: (action: ActionToastButton) => void;
  closeButton: ReactNode;
}

interface InputSheetProps extends SheetContentProps {
  input: ActionToastInput;
  fieldRef: RefObject<(HTMLInputElement & HTMLTextAreaElement) | null>;
  value: string;
  onValueChange: (value: string) => void;
}

/** 메시지 아래에 입력칸을, 그 아래 오른쪽에 버튼을 놓는다. */
export function InputSheet({ size, messageId, message, icon, actions, onAction, closeButton, input, fieldRef, value, onValueChange }: InputSheetProps) {
  // Enter는 마지막 액션(=주 액션 컨벤션)을 부른다. IME 조합 중 Enter는 글자 확정용이므로 무시.
  const submit = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
    const primary = actions[actions.length - 1];
    if (!primary || primary.disabled) return;
    event.preventDefault();
    onAction(primary);
  };
  const field = { ref: fieldRef, size: size.control, value, placeholder: input.placeholder };
  return (
    <div className={`flex flex-col gap-2.5 ${size.stackPadding}`}>
      <div className={`flex items-start ${size.gap}`}>
        {icon}
        <SheetMessage id={messageId} size={size}>{message}</SheetMessage>
        {closeButton}
      </div>
      {input.type === "text" ? (
        <Input {...field} variant="box" onChange={(event) => onValueChange(event.target.value)} onKeyDown={submit} />
      ) : (
        <Textarea {...field} rows={input.rows ?? 3} onChange={(event) => onValueChange(event.target.value)} />
      )}
      <SheetActions actions={actions} size={size} onAction={onAction} className="flex justify-end gap-1.5" />
    </div>
  );
}

/** 한 줄에 아이콘, 메시지, 버튼을 놓는다. */
export function RowSheet({ size, messageId, message, icon, actions, onAction, closeButton }: SheetContentProps) {
  return (
    <div className={`flex items-center ${size.gap} ${size.rowPadding}`}>
      {icon}
      <SheetMessage id={messageId} size={size}>{message}</SheetMessage>
      <SheetActions actions={actions} size={size} onAction={onAction} className="flex shrink-0 gap-1.5" />
      {closeButton}
    </div>
  );
}

/** 좁은 화면에서 메시지가 여러 줄일 때. 위에서부터 아이콘, 메시지, 버튼을 쌓는다. */
export function StackedSheet({ size, messageId, message, icon, actions, onAction, closeButton }: SheetContentProps) {
  return (
    <div className={`relative flex flex-col ${size.gap} ${size.stackPadding}`}>
      {closeButton && <div className="absolute right-3 top-3">{closeButton}</div>}
      <div className="flex justify-center">{icon}</div>
      <SheetMessage id={messageId} size={size} className="text-center">{message}</SheetMessage>
      <SheetActions actions={actions} size={size} onAction={onAction} className="flex justify-end gap-1.5" />
    </div>
  );
}

/** `RowSheet`로 놓았을 때 메시지가 한 줄에 들어가는지 재는 보이지 않는 칸. */
export function SheetMeasure({ size, message, actions, measureRef }: Pick<SheetContentProps, "size" | "message" | "actions"> & { measureRef: RefObject<HTMLDivElement | null> }) {
  return (
    <div aria-hidden className={`invisible pointer-events-none absolute inset-0 flex items-center ${size.gap} ${size.rowPadding}`}>
      <span className={`${size.icon} shrink-0`} />
      <SheetMessage textRef={measureRef} size={size}>{message}</SheetMessage>
      <SheetActions actions={actions} size={size} className="flex shrink-0 gap-1.5" />
    </div>
  );
}
