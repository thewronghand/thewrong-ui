import { useCallback, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";

import { slot } from "@/components/_shared/slot";
import { Input } from "@/components/input";
import { UnstyledButton } from "@/components/unstyled-button";
import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";

import type { EditableTextProps } from "./types";

interface EditingInputProps
  extends Omit<EditableTextProps, "viewLabel" | "editing" | "onEditingChange" | "className"> {
  onClose: () => void;
  /** 입력칸이 사라질 때 포커스가 그 안에 있었는지 알린다. */
  onUnmount: (hadFocus: boolean) => void;
}

/** 편집하는 동안만 마운트한다. 고친 글자와 저장 중 상태가 편집 한 번마다 새로 시작한다. */
function EditingInput({
  value,
  onCommit,
  onDraftChange,
  onClose,
  onUnmount,
  hasError = false,
  size,
  inputSize,
  disabled,
  ...inputProps
}: EditingInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [initialValue] = useState(value);
  const [draft, setDraft] = useState(value);
  const [pending, setPending] = useState(false);
  // onCommit이 실행 중에 포커스를 옮기면 blur가 렌더 전에 들어온다. 중복 확정은 state가 아니라 ref로 막는다.
  const committingRef = useRef(false);
  // 닫아 달라고 알린 뒤인지. 호출부가 `onEditingChange(false)` 안에서 다른 곳에 포커스를 주면 입력칸이 사라지기 전에 blur가
  // 들어오므로, 취소한 글자를 확정하거나 두 번 확정하지 않게 막는다. 호출부가 닫지 않아 입력칸으로 돌아오거나 더 고치면 다시 푼다.
  const closingRef = useRef(false);
  const mountedRef = useRef(false);

  useLayoutEffect(() => {
    const input = inputRef.current;
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      onUnmount(input !== null && input.ownerDocument.activeElement === input);
    };
  }, [onUnmount]);

  const close = () => {
    closingRef.current = true;
    onClose();
  };

  const commit = async () => {
    if (committingRef.current) return;
    if (draft === initialValue) {
      close();
      return;
    }
    committingRef.current = true;
    setPending(true);
    let accepted = false;
    try {
      accepted = (await onCommit(draft)) !== false;
    } finally {
      committingRef.current = false;
      // 기다리는 동안 바깥에서 닫았으면 그 뒤에 새로 연 편집을 건드리지 않는다.
      if (mountedRef.current) {
        setPending(false);
        if (accepted) close();
      }
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    // 모달·드로어 안에서 편집(또는 한글 조합)만 취소하고 바깥은 닫지 않는다.
    if (event.key === "Escape") event.stopPropagation();
    // 한글 조합 중 Enter·Escape는 글자를 확정하거나 지우는 키다.
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Enter") {
      event.preventDefault();
      // 글자에서 Enter를 누른 채 있으면 열고 닫기가 되풀이되므로 반복 입력은 무시한다.
      if (!event.repeat) void commit();
    } else if (event.key === "Escape" && !committingRef.current) {
      close();
    }
  };

  return (
    <Input
      {...inputProps}
      ref={inputRef}
      size={size ?? inputSize ?? "small"}
      autoFocus
      hasError={hasError}
      aria-invalid={hasError || undefined}
      aria-busy={pending || undefined}
      readOnly={pending}
      // 저장하는 동안 호출부가 `disabled={saving}`을 줘도 포커스를 잃지 않게, 그동안은 읽기 전용으로만 잠근다.
      disabled={disabled && !pending}
      value={draft}
      onChange={(event) => {
        closingRef.current = false;
        setDraft(event.target.value);
        onDraftChange?.(event.target.value);
      }}
      onFocus={() => {
        closingRef.current = false;
      }}
      onBlur={() => {
        if (!closingRef.current) void commit();
      }}
      onKeyDown={handleKeyDown}
    />
  );
}

/**
 * 누르면 입력칸이 되는 글자. 제목·이름처럼 평소에는 읽고 가끔 고치는 한 줄 글자에 쓴다.
 * 늘 입력받는 폼 필드에는 `Input`을 쓴다.
 *
 * - Enter와 포커스 이탈은 확정, Escape는 취소다. 한글 조합 중의 Enter·Escape는 무시한다. 창을 전환해도 포커스가 떠나 확정된다.
 * - 모달·드로어 안에서 Escape는 편집만 취소하고 바깥 오버레이는 닫지 않는다.
 * - 키보드로 확정하거나 취소하면 포커스가 글자로 돌아온다. 다른 곳을 눌러 확정하면 포커스를 옮기지 않는다.
 * - 저장이 실패하면(`onCommit`이 `false`를 반환하거나 reject) 고친 글자를 둔 채 편집 상태를 유지한다.
 * - 저장을 기다리는 동안은 읽기 전용이고 Escape로 취소할 수 없다. 끝나지 않을 수 있는 요청에는 호출부가 시간 제한을 둔다.
 * - 옆에 "취소" 버튼을 둘 때는 `onMouseDown={(event) => event.preventDefault()}`를 준다. 없으면 버튼을 누르는 순간 포커스가 떠나
 *   click보다 먼저 확정된다.
 * - 글자는 넘치면 말줄임한다. 폭을 정하지 않으면 부모 폭까지 늘어나므로 `className="max-w-48"`처럼 상한을 준다.
 * - 입력칸은 부모 폭을 채운다(`Input`과 같다). 글자와 입력칸의 폭이 다르면 편집을 닫을 때 옆 요소가 움직여, 옆 버튼을 누른 클릭이
 *   빗나갈 수 있다. 옆에 누를 것이 있으면 고정 폭 부모로 감싼다.
 * - 툴팁을 붙일 때는 `editing`을 제어해 편집 중에는 내용을 비운다: `<Tooltip content={editing ? null : "클릭하여 편집"}>`.
 *
 * @example
 * ```tsx
 * <EditableText
 *   aria-label="곡 제목"
 *   value={song.title}
 *   maxLength={200}
 *   className="max-w-48 font-bold"
 *   containerProps={{ className: "w-48" }}
 *   onCommit={async (title) => { await api.updateSong(song.id, { title }); }}
 * />
 * ```
 */
export function EditableText({
  value,
  "aria-label": ariaLabel,
  viewLabel,
  placeholder,
  disabled = false,
  editing: controlledEditing,
  onEditingChange,
  className,
  ...editingProps
}: EditableTextProps) {
  const messages = useMessages();
  const [uncontrolledEditing, setUncontrolledEditing] = useState(false);
  const editing = controlledEditing ?? uncontrolledEditing;
  const viewRef = useRef<HTMLButtonElement>(null);
  const restoreFocusRef = useRef(false);
  const rememberFocus = useCallback((hadFocus: boolean) => {
    restoreFocusRef.current = hadFocus;
  }, []);

  const setEditing = (next: boolean) => {
    if (controlledEditing === undefined) setUncontrolledEditing(next);
    onEditingChange?.(next);
  };

  useLayoutEffect(() => {
    if (editing || !restoreFocusRef.current) return;
    restoreFocusRef.current = false;
    viewRef.current?.focus();
  }, [editing]);

  if (editing) {
    return (
      <EditingInput
        {...editingProps}
        aria-label={ariaLabel}
        value={value}
        placeholder={placeholder}
        disabled={disabled}
        onClose={() => setEditing(false)}
        onUnmount={rememberFocus}
      />
    );
  }

  const isEmpty = value === "";
  return (
    <UnstyledButton
      {...slot("editable-text", { empty: isEmpty })}
      ref={viewRef}
      aria-label={viewLabel ?? messages.editValue(ariaLabel, isEmpty ? (placeholder ?? "") : value)}
      disabled={disabled}
      className={cn(
        "max-w-full cursor-text truncate rounded-control-mini px-1 text-left enabled:hover:bg-bg-subtle disabled:text-fg-disabled",
        isEmpty && "text-fg-subtle",
        className,
      )}
      onClick={() => setEditing(true)}
      onKeyDown={(event) => {
        // 확정·취소하면 포커스가 여기로 돌아온다. 누른 채인 Enter가 편집을 다시 열거나, 누른 채인 Escape가 바깥 모달을 닫지 않게 한다.
        if (!event.repeat) return;
        if (event.key === "Enter") event.preventDefault();
        if (event.key === "Escape") event.stopPropagation();
      }}
    >
      {isEmpty ? placeholder : value}
    </UnstyledButton>
  );
}
