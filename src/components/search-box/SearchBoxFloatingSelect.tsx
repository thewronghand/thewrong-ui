import type { SelectOption } from "@/components/select";

import { SearchBoxSelectField } from "./SearchBoxSelectField";

interface Props {
  /** 라벨 — 미선택일 땐 인풋 안의 placeholder처럼, 선택/포커스 시 상단 보더로 부유. */
  label: string;
  options: SelectOption[];
  value: string;
  onChange: (next: string) => void;
  size: "mini" | "small";
}

/**
 * SearchBox 전용 플로팅 라벨 셀렉트.
 *
 * 단일 선택 — value가 빈 문자열이면 미선택(라벨이 안에 머무름).
 * 선택되면 라벨이 상단 보더로 떠오르고 트리거에는 선택 옵션 라벨이 표시됨.
 */
export function SearchBoxFloatingSelect({ label, options, value, onChange, size }: Props) {
  const selected = options.find((option) => String(option.value) === value);

  return (
    <SearchBoxSelectField
      label={label}
      options={options}
      size={size}
      triggerText={selected?.label ?? ""}
      filled={Boolean(selected)}
      isSelected={(optionValue) => optionValue === value}
      onSelect={onChange}
    />
  );
}
