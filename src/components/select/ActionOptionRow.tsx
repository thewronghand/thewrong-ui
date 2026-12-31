import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";

import { hasRunnableAction, hasStatus, runActionByKey, showsActive } from "./option-action";
import { OptionRow, type OptionRowProps } from "./OptionRow";
import type { SelectOptionAction } from "./types";

/**
 * 포인터 전용 버튼. 포커스를 받을 수 없는 span + aria-hidden — option 안에 포커스 가능한 요소를
 * 두면 nested-interactive가 되므로 button/tabIndex를 쓰지 않는다. 키보드·보조기술은 옵션의 설명과 단축키로 접근한다.
 * mousedown 기본 동작을 막아 포커스가 옵션/검색 입력에 남고, click 전파를 막아 선택·닫힘을 차단한다.
 */
function ActionButton({ action }: { action: SelectOptionAction }) {
  return (
    <span
      aria-hidden
      title={action.label}
      data-select-option-action=""
      data-disabled={action.disabled || undefined}
      onMouseDown={(event) => {
        event.preventDefault();
        event.stopPropagation();
      }}
      onClick={(event) => {
        event.stopPropagation();
        if (!action.disabled) action.onAction();
      }}
      className={cn(
        "-my-0.5 flex size-6 shrink-0 items-center justify-center rounded-control-mini transition-colors [&_svg]:size-4",
        action.disabled
          ? "cursor-not-allowed text-fg-disabled"
          : "cursor-pointer text-fg-muted hover:bg-bg-muted hover:text-fg-default",
      )}
    >
      {action.icon}
    </span>
  );
}

type ActionOptionRowProps = Pick<OptionRowProps, "option" | "index" | "list" | "isSelected" | "getItemProps" | "onPick">;

/** `status`와 `action`을 그리는 옵션. Select만 쓴다. */
export function ActionOptionRow(props: ActionOptionRowProps) {
  const messages = useMessages();
  const { option, index, list } = props;
  const { action } = option;
  const runnable = hasRunnableAction(option);
  const hintId = `${list.optionId(index)}-action`;

  return (
    <OptionRow
      {...props}
      tintsSelected
      showsActive={showsActive(option)}
      aria-describedby={action ? hintId : undefined}
      aria-keyshortcuts={runnable ? "Shift+Enter" : undefined}
      onKeyDownFirst={(event) => runActionByKey(event, option)}
    >
      {hasStatus(option) && <span className="shrink-0 text-xs text-fg-subtle">{option.status}</span>}
      {action && (
        <>
          {/* 보조기술용 설명 — hidden이라 옵션 이름에는 섞이지 않고 aria-describedby로만 읽힌다. */}
          <span id={hintId} hidden>
            {action.disabled ? messages.actionUnavailable(action.label) : `${action.label}: Shift+Enter`}
          </span>
          {/* 시각 키보드 사용자용 단축키 힌트 — 활성 행에만. 보조기술은 위 설명으로 듣는다. */}
          {list.activeIndex === index && runnable && (
            <span aria-hidden data-select-option-action-hint="" className="shrink-0 text-xs text-fg-subtle">
              ⇧↵
            </span>
          )}
          <ActionButton action={action} />
        </>
      )}
    </OptionRow>
  );
}
