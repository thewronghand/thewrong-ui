import { File as FileIcon, Upload, X } from "@/components/_shared/icons";
import { forwardRef, useEffect, useRef, useState, type ComponentPropsWithoutRef, type DragEvent, type ReactNode } from "react";

import { slot } from "@/components/_shared/slot";
import { useFieldControl } from "@/components/_shared/field-context";
import { useControllable } from "@/components/_shared/use-controllable";
import { useListMotion } from "@/components/_shared/use-list-motion";
import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";

import { formatFileSize, splitFiles, type FileRejection } from "./file-utils";

export interface FileInputProps
  extends Omit<ComponentPropsWithoutRef<"input">, "value" | "defaultValue" | "onChange" | "type" | "size"> {
  /** 고른 파일(제어). */
  value?: File[];
  /** @default [] */
  defaultValue?: File[];
  onValueChange?: (files: File[]) => void;
  /** 파일 하나의 최대 크기(바이트). */
  maxSize?: number;
  /** 최대 개수. `multiple`일 때만 쓴다. */
  maxFiles?: number;
  /** 형식·용량·개수에 걸린 파일을 전달한다. 안내는 호출부가 한다. */
  onReject?: (rejections: FileRejection[]) => void;
  /** 영역의 첫 줄. @default "Drop files here or click to choose" */
  label?: ReactNode;
  /** 둘째 줄. 형식과 용량 제한을 적는다. */
  description?: ReactNode;
  /** @default false */
  hasError?: boolean;
  /** 고른 파일 목록을 아래에 보인다. 직접 그리려면 끈다. @default true */
  hasFileList?: boolean;
  /** 바깥 상자에 병합하는 클래스. */
  className?: string;
}

/**
 * 파일을 끌어다 놓거나 눌러서 고르는 영역. 업로드는 하지 않고 `File` 목록만 전달한다.
 *
 * - `accept`는 끌어다 놓은 파일에도 적용한다. 확장자는 쉽게 바꿀 수 있으니 서버에서도 검사한다.
 * - `multiple`이면 새로 고른 파일이 뒤에 더해지고, 아니면 바뀐다.
 * - `name`을 주면 네이티브 폼 제출에도 고른 파일이 담긴다.
 *
 * @example
 * ```tsx
 * <FileInput multiple accept="image/*" maxSize={5 * 1024 * 1024} maxFiles={10} description="이미지, 한 장에 5MB까지"
 *   value={files} onValueChange={setFiles} onReject={(rejections) => setError(describe(rejections))} />
 * ```
 */
export const FileInput = forwardRef<HTMLInputElement, FileInputProps>(
  (
    {
      value,
      defaultValue = [],
      onValueChange,
      accept,
      multiple = false,
      maxSize,
      maxFiles,
      onReject,
      label,
      description,
      hasError = false,
      hasFileList = true,
      disabled = false,
      required,
      id,
      className,
      "aria-describedby": describedBy,
      ...props
    },
    ref,
  ) => {
    const messages = useMessages();
    const [files, setFiles] = useControllable(value, defaultValue, onValueChange);
    const [isDragging, setIsDragging] = useState(false);
    const listRef = useRef<HTMLUListElement>(null);
    useListMotion(listRef);
    const inputRef = useRef<HTMLInputElement | null>(null);
    const { helpId, controlProps } = useFieldControl({
      ...props,
      id,
      hasHelp: Boolean(description),
      hasError,
      "aria-describedby": describedBy,
    });
    const inputId = controlProps.id;

    // 끌어다 놓거나 지운 결과가 네이티브 폼 제출과 required 검사에도 맞도록 input의 파일을 맞춘다.
    useEffect(() => {
      const input = inputRef.current;
      if (!input || typeof DataTransfer === "undefined") return;
      const transfer = new DataTransfer();
      files.forEach((file) => transfer.items.add(file));
      input.files = transfer.files;
    }, [files]);

    const addFiles = (incoming: File[]) => {
      if (incoming.length === 0) return;
      const { accepted, rejected } = splitFiles(incoming, multiple ? files.length : 0, {
        accept,
        maxSize,
        maxFiles: multiple ? maxFiles : 1,
      });
      if (accepted.length > 0) setFiles(multiple ? [...files, ...accepted] : accepted);
      if (rejected.length > 0) onReject?.(rejected);
    };

    const handleDrag = (event: DragEvent, isOver: boolean) => {
      event.preventDefault();
      if (!disabled) setIsDragging(isOver);
    };

    return (
      <div className={cn("flex w-full min-w-0 flex-col gap-2", className)}>
        <label
          {...slot("file-input", { dragging: isDragging, invalid: hasError, disabled })}
          htmlFor={inputId}
          onDragEnter={(event) => handleDrag(event, true)}
          onDragOver={(event) => handleDrag(event, true)}
          onDragLeave={(event) => {
            // 안쪽 요소로 옮겨 갈 때의 leave는 무시한다.
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) handleDrag(event, false);
          }}
          onDrop={(event) => {
            handleDrag(event, false);
            if (!disabled) addFiles(Array.from(event.dataTransfer.files));
          }}
          className={cn(
            "relative flex cursor-pointer flex-col items-center gap-1 rounded-surface border-2 border-dashed px-4 py-8 text-center transition-colors",
            "focus-within:ring-button focus-within:ring-focus-primary",
            isDragging
              ? "border-primary-indicator bg-primary-subtle"
              : hasError
                ? "border-border-danger bg-bg-surface"
                : "border-border-default bg-bg-surface hover:bg-bg-subtle",
            disabled && "cursor-not-allowed border-border-subtle bg-bg-disabled text-fg-disabled hover:bg-bg-disabled",
          )}
        >
          <Upload aria-hidden="true" className={cn("mb-1 size-6 text-icon-secondary transition-[translate] motion-reduce:transition-none", isDragging && "-translate-y-1")} />
          <span className={cn("text-sm font-medium", disabled ? "text-fg-disabled" : "text-fg-default")}>{label === undefined ? messages.dropFiles : label}</span>
          {description && <span id={helpId} className="text-xs text-fg-muted">{description}</span>}
          <input
            {...props}
            ref={(node) => {
              inputRef.current = node;
              if (typeof ref === "function") ref(node);
              else if (ref) ref.current = node;
            }}
            {...controlProps}
            type="file"
            accept={accept}
            multiple={multiple}
            required={required}
            disabled={disabled}
            onChange={(event) => addFiles(Array.from(event.target.files ?? []))}
            className="absolute inset-0 size-full cursor-[inherit] opacity-0 file:cursor-[inherit]"
          />
        </label>
        {hasFileList && files.length > 0 && (
          <ul ref={listRef} aria-label={messages.chosenFiles} className="flex flex-col gap-1">
            {files.map((file, index) => (
              <li
                key={`${file.name}-${file.size}-${file.lastModified}-${index}`}
                {...slot("file-input-item")}
                className="flex items-center gap-2 rounded-control-medium border border-border-subtle bg-bg-surface py-1.5 pr-1.5 pl-3 text-sm text-fg-default"
              >
                <FileIcon aria-hidden="true" className="size-4 shrink-0 text-icon-secondary" />
                <span className="min-w-0 flex-1 truncate">{file.name}</span>
                <span className="shrink-0 text-xs text-fg-subtle tabular-nums">{formatFileSize(file.size)}</span>
                <button
                  type="button"
                  aria-label={messages.removeItem(file.name)}
                  disabled={disabled}
                  onClick={() => {
                    setFiles(files.filter((_, candidate) => candidate !== index));
                    inputRef.current?.focus();
                  }}
                  className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-control-mini text-fg-muted outline-none hover:bg-bg-subtle hover:text-fg-default focus-visible:ring-button focus-visible:ring-focus-primary disabled:cursor-not-allowed"
                >
                  <X aria-hidden="true" className="size-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  },
);

FileInput.displayName = "FileInput";
