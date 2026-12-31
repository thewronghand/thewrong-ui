import { Tabs } from "@thewrong/ui/tabs";
import { Heading, Text } from "@thewrong/ui/text";
import { memo, useLayoutEffect, useRef } from "react";

import { expandSheet, getSlug, type Cell, type Sheet } from "./states/define";
import { findPlace, getEntry, GROUPS, type Group } from "./states/index";

/** 칸 하나. `data-opens`는 열 수 있는 칸이고, 테스트와 사진 비교가 이것을 보고 연다. */
function StateCell({ target, cell: { section, caption, chips, props, isOpenable } }: { target: Sheet; cell: Cell }) {
  const opens = isOpenable ? target.opens : undefined;
  return (
    <div data-state={section} data-opens={opens?.by} data-opens-on={opens?.on} data-opens-inside={opens?.isInside ? "" : undefined}>
      <div style={{ width: target.width }}>{target.draw(props, section)}</div>
      <a href={`#states--${section}`} aria-label={caption} title={caption}>{chips.map((chip) => <span key={chip}>{chip}</span>)}</a>
    </div>
  );
}

function StateSheet({ target }: { target: Sheet }) {
  const rows = expandSheet(target);
  const isGrouped = rows.some(({ group }) => group !== undefined);
  const columns = Math.max(...rows.map(({ cells }) => cells.length));
  return (
    <section data-sheet={getSlug(target)} aria-label={target.name}>
      <a href={`#${getEntry(target).name}`} className="w-fit text-sm font-semibold hover:text-primary-fg hover:underline">{target.name}</a>
      <div style={{ gridTemplateColumns: `repeat(${columns + (isGrouped ? 2 : 1)}, max-content)` }} data-top-aligned={target.isTopAligned ? "" : undefined}>
        {rows.map(({ key, group, label, isStart, cells }) => (
          <div key={key} className="states-row" data-group-start={isStart ? "" : undefined}>
            {isGrouped && <strong>{group}</strong>}
            <span>{label}</span>
            {cells.map((cell) => <StateCell key={cell.section} target={target} cell={cell} />)}
          </div>
        ))}
      </div>
    </section>
  );
}

/** 칸이 수백 개라 주소만 바뀔 때는 다시 그리지 않는다. */
const StateSheets = memo(function StateSheets({ sheets }: Pick<Group, "sheets">) {
  return <div className="states">{sheets.map((target) => <StateSheet key={target.name} target={target} />)}</div>;
});

/** 주소가 가리키는 장이나 칸으로 옮기고, 칸은 표시한다. */
function useShowPlace({ group, slug, cell }: ReturnType<typeof findPlace>) {
  const shown = useRef<Group>(undefined);
  useLayoutEffect(() => {
    const isNewTab = shown.current !== group;
    shown.current = group;
    if (isNewTab) document.querySelector('.states-tabs > * > [role="tablist"] > [aria-selected="true"]')?.scrollIntoView({ inline: "center", block: "nearest" });
    if (cell !== undefined) {
      const target = document.querySelector<HTMLElement>(`[data-state="${CSS.escape(cell)}"]`);
      target?.setAttribute("data-shown", "");
      const box = target?.getBoundingClientRect();
      // 이미 보이는 칸의 이름을 눌렀으면 움직이지 않는다. 위의 120px은 머리글에 가린다.
      if (box && (isNewTab || box.top < 120 || box.bottom > innerHeight)) target?.scrollIntoView({ block: "center" });
      return () => target?.removeAttribute("data-shown");
    }
    if (slug === undefined) scrollTo(0, 0);
    else document.querySelector(`[data-sheet="${CSS.escape(slug)}"]`)?.scrollIntoView();
  }, [group, slug, cell]);
}

/** 컴포넌트마다 축을 곱한 모든 상태. 축은 `states/`에 적는다. */
export function States({ section }: { section: string }) {
  const place = findPlace(section);
  useShowPlace(place);
  return (
    <div className="mx-auto flex max-w-[1900px] flex-col gap-5 p-4 md:p-6">
      <div className="flex max-w-3xl flex-col gap-2 pt-4">
        <Heading level={1}>All states</Heading>
        <Text color="muted">Every component in every state, side by side. Two cells that look alike but say different things are a bug. Press the buttons that say Open to see the states inside, and press the tags under a cell to get a link to it.</Text>
      </div>
      <div className="states-tabs" data-state-tabs={GROUPS.map(({ id }) => id).join(" ")}>
        <Tabs
          aria-label="Categories"
          value={place.group?.id}
          onValueChange={(id) => {
            location.hash = `states--${id}`;
          }}
          items={GROUPS.map(({ id, label, sheets }) => ({ value: id, label, content: <StateSheets sheets={sheets} /> }))}
        />
      </div>
    </div>
  );
}
