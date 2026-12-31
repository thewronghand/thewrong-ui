import type { ReactNode, Ref } from "react";

import { slot } from "@/components/_shared/slot";
import { useMessages } from "@/locale/context";

import type { SelectOption } from "./types";

interface OptionListProps {
  options: SelectOption[];
  listRef: Ref<HTMLDivElement>;
  isSearchLoading: boolean;
  renderOption: (option: SelectOption, index: number) => ReactNode;
  /** 마지막 옵션 뒤에 붙는 것. */
  footer?: ReactNode;
}

/** 옵션이 스크롤되는 칸. 옵션이 없으면 까닭을 알린다. */
export function OptionList({ options, listRef, isSearchLoading, renderOption, footer }: OptionListProps) {
  const messages = useMessages();
  return (
    <div {...slot("select-list")} ref={listRef} className="ui-scrollbar relative max-h-72 overflow-y-auto py-1">
      {options.length === 0 ? (
        <div className="px-3 py-4 text-center text-sm text-fg-subtle">
          {isSearchLoading ? messages.searching : messages.noOptions}
        </div>
      ) : (
        options.map(renderOption)
      )}
      {footer}
    </div>
  );
}
