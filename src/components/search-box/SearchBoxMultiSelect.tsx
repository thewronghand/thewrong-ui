import type { SelectOption } from "@/components/select";

import { SearchBoxSelectField } from "./SearchBoxSelectField";

interface Props {
  /** 라벨 — 미선택일 땐 트리거 안의 placeholder처럼, 선택/오픈 시 상단 보더로 부유. */
  label: string;
  options: SelectOption[];
  /** CSV 직렬화된 값. 빈 문자열이면 선택 없음. */
  value: string;
  onChange: (csv: string) => void;
  size: "mini" | "small";
}

/**
 * SearchBox 전용 다중 선택. 트리거 버튼 + 드롭다운 체크박스 리스트.
 *
 * 값은 CSV(string) 직렬화 — URL/zod schema와의 호환을 위해 SearchValues `Record<string, string>`
 * 시그니처를 유지한다. 빈 값이면 미선택, "A,B"면 두 항목 선택.
 */
export function SearchBoxMultiSelect({ label, options, value, onChange, size }: Props) {
  const selected = new Set(value.split(",").filter(Boolean));
  const selectedOptions = options.filter((option) => selected.has(String(option.value)));

  const toggle = (optionValue: string) => {
    const next = new Set(selected);
    if (!next.delete(optionValue)) next.add(optionValue);
    // 고른 순서가 아니라 options 순서로 직렬화한다.
    onChange(
      options
        .map((option) => String(option.value))
        .filter((item) => next.has(item))
        .join(","),
    );
  };

  return (
    <SearchBoxSelectField
      label={label}
      options={options}
      size={size}
      triggerText={selectedOptions.map((option) => option.label).join(", ")}
      filled={selected.size > 0}
      isSelected={(optionValue) => selected.has(optionValue)}
      onSelect={toggle}
      multiple
    />
  );
}
