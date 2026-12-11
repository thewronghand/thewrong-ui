import { useCallback, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";

import { Input } from "@/components/input";
import { UnstyledButton } from "@/components/unstyled-button";
import { cn } from "@/lib/utils";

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
  inputSize = "small",
  ...inputProps
}: EditingInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [initialValue] = useState(value);
  const [draft, setDraft] = useState(value);
  const [pending, setPending] = useState(false);
  // onCommit이 실행 중에 포커스를 옮기면 blur가 렌더 전에 들어온다. 중복 확정은 state가 아니라 ref로 막는다.
  const committingRef = useRef(false);
  const mountedRef = useRef(false);

  useLayoutEffect(() => {
    const input = inputRef.current;
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      onUnmount(input !== null && input.ownerDocument.activeElement === input);
    };
  }, [onUnmount]);

  const commit = async () => {
    if (committingRef.current) return;
    if (draft === initialValue) {
      onClose();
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
        if (accepted) onClose();
      }
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    // 한글 조합 중 Enter·Escape는 글자를 확정하거나 지우는 키다.
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Enter") {
      event.preventDefault();
      // 글자에서 Enter를 누른 채 있으면 열고 닫기가 되풀이되므로 반복 입력은 무시한다.
      if (!event.repeat) void commit();
    } else if (event.key === "Escape") {
      // 모달·드로어 안에서 편집만 취소하고 바깥은 닫지 않는다.
      event.stopPropagation();
      if (!committingRef.current) onClose();
    }
  };

  return (
    <Input
      {...inputProps}
      ref={inputRef}
      variant="box"
      inputSize={inputSize}
      autoFocus
      hasError={hasError}
      aria-invalid={hasError || undefined}
      aria-busy={pending || undefined}
      readOnly={pending}
      value={draft}
      onChange={(event) => {
        setDraft(event.target.value);
        onDraftChange?.(event.target.value);
      }}
      onBlur={() => void commit()}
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
      ref={viewRef}
      aria-label={viewLabel ?? `${ariaLabel}: ${isEmpty ? (placeholder ?? "") : value}, 수정`}
      disabled={disabled}
      className={cn(
        "max-w-full cursor-text truncate rounded-control-mini px-1 text-left enabled:hover:bg-bg-subtle disabled:text-fg-disabled",
        isEmpty && "text-fg-subtle",
        className,
      )}
      onClick={() => setEditing(true)}
      onKeyDown={(event) => {
        // Enter로 확정하면 포커스가 여기로 돌아온다. 누른 채인 Enter가 편집을 다시 열지 않게 한다.
        if (event.repeat) event.preventDefault();
      }}
    >
      {isEmpty ? placeholder : value}
    </UnstyledButton>
  );
}
