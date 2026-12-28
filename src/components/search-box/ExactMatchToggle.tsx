import { Check } from "@/components/_shared/icons";

import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";

interface Props {
  value: boolean;
  onChange: (next: boolean) => void;
  size: "mini" | "small";
}

/**
 * SearchBox "완전일치" 토글.
 *
 * 시안(`완전일치.png`): 박스 없는 인라인 체크 아이콘 + 라벨.
 * - 비활성: 회색 체크 + 회색 라벨
 * - 활성: 파란 체크 + 파란 라벨
 */
export function ExactMatchToggle({ value, onChange, size }: Props) {
  const messages = useMessages();
  const isMini = size === "mini";
  const labelText = isMini ? "text-xs" : "text-sm";
  const iconSize = isMini ? "h-3.5 w-3.5" : "h-4 w-4";

  return (
    <label className="inline-flex cursor-pointer items-center gap-1 select-none">
      <input
        type="checkbox"
        checked={value}
        onChange={(e) => onChange(e.target.checked)}
        className="peer sr-only"
      />
      {/* 테마가 바꾼 아이콘은 mask로 그려 밖의 선이 잘리므로, 포커스는 감싼 칸에 그린다. */}
      <span className="inline-flex peer-focus-visible:outline-2 peer-focus-visible:outline-focus-primary peer-focus-visible:outline-offset-1">
        <Check
          className={cn(iconSize, "stroke-3 transition-colors", value ? "text-primary-fg" : "text-icon-tertiary")}
          aria-hidden="true"
        />
      </span>
      <span
        className={cn(labelText, "font-medium transition-colors", value ? "text-primary-fg" : "text-fg-subtle")}
      >
        {messages.exactMatch}
      </span>
    </label>
  );
}
