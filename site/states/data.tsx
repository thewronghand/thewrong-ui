import { BarChart, LineChart, PieChart } from "@thewrong/ui/chart";
import { ChatComposer, ChatMessage, ChatMessageList } from "@thewrong/ui/chat";
import { Icon } from "@thewrong/ui/icon";
import { List, ListItem } from "@thewrong/ui/list";
import { SearchBox } from "@thewrong/ui/search-box";
import { TableCheckbox } from "@thewrong/ui/table-checkbox";
import { TreeView } from "@thewrong/ui/tree-view";
import { useEffect, useRef, type ComponentProps, type ReactNode } from "react";

import { OFF_ON, sheet, type Sheet } from "./define";
import { idle, OPTIONS, PAIR, PLUS } from "./parts";
import { tables } from "./tables";

const CHART_COLORS = [1, 2, 3, 4, 5, 6, "neutral", "success", "warning", "error", "info"] as const;
type Day = { day: string } & Record<`c${number}`, number>;
/** 색마다 한 계열. 값은 색의 차례로 정해 언제 그려도 같다. */
const DAYS = ["Mon", "Tue", "Wed"].map((day, row): Day => Object.assign({ day }, Object.fromEntries(CHART_COLORS.map((_, index) => [`c${index}`, 4 + ((index * 5 + row * 7) % 11)]))));
const SERIES = CHART_COLORS.map((color, index) => ({ key: `c${index}` as const, label: `Color ${color}`, color }));
const SLICES = CHART_COLORS.map((color, index) => ({ label: `Color ${color}`, value: 4 + (index % 4), color }));
/** 0 아래로 내려가는 값이 있어야 0의 선이 나온다. */
const BELOW_ZERO = DAYS.map((day, index) => ({ ...day, c0: index === 1 ? -6 : 5 }));

const TREE = [{ value: "photos", label: "Photos", icon: <Icon name="folder" />, children: PAIR }, { value: "readme", label: "readme.md" }];
const KINDS = OPTIONS.map(({ value, label }) => ({ value, label }));

/** 바닥에서 벗어나야 나오는 버튼이 보이게, 넘치는 대화를 맨 위로 올려 둔다. */
function ScrolledUp({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const log = ref.current?.querySelector('[role="log"]');
    // 목록이 처음에 바닥으로 내려간 뒤에 올려야 읽으러 올라간 것으로 본다.
    const scrollUp = () => requestAnimationFrame(() => log?.scrollTo(0, 0));
    log?.addEventListener("scroll", scrollUp, { once: true });
    return () => log?.removeEventListener("scroll", scrollUp);
  }, []);
  return <div ref={ref} style={{ display: "flex", height: 120 }}>{children}</div>;
}

export const data: Sheet[] = [
  ...tables,
  sheet<ComponentProps<typeof TableCheckbox>>({
    name: "TableCheckbox",
    states: { checked: OFF_ON, indeterminate: OFF_ON, disabled: OFF_ON },
    skipped: { pointerEventsNone: "누르는 곳을 부모에 넘길 뿐 모양은 같다" },
    draw: ({ checked = false, ...props }) => <div className="flex"><TableCheckbox ariaLabel="Select row" checked={checked} onCheckedChange={idle} {...props} /></div>,
  }),
  sheet<ComponentProps<typeof List>>({
    name: "List",
    isTopAligned: true,
    looks: { size: ["medium", "small"], isDivided: OFF_ON },
    width: 170,
    draw: (props) => <List {...props}><ListItem description="In stock">Bag</ListItem><ListItem>Mug</ListItem></List>,
  }),
  sheet<ComponentProps<typeof ListItem>>({
    name: "ListItem",
    isTopAligned: true,
    states: { "~click": { still: {}, clickable: { onClick: idle } }, isSelected: OFF_ON, disabled: OFF_ON },
    alone: { "~content": { text: {}, full: { description: "In stock", leading: PLUS, trailing: "$48" } } },
    width: 130,
    draw: (props) => <List><ListItem {...props}>Bag</ListItem></List>,
  }),
  sheet<ComponentProps<typeof TreeView>>({
    name: "TreeView",
    isTopAligned: true,
    states: {
      "~expanded": { closed: { expanded: [] }, expanded: { expanded: ["photos"] } },
      "~selected": { none: { value: "" }, parent: { value: "photos" }, child: { value: "bag" } },
      "~option": { usual: {}, disabled: { items: TREE.map((item) => ({ ...item, disabled: true, children: item.children?.map((child) => ({ ...child, disabled: true })) })) } },
    },
    width: 140,
    draw: (props) => <TreeView aria-label="Files" items={TREE} onValueChange={idle} onExpandedChange={idle} {...props} />,
  }),
  sheet<ComponentProps<typeof SearchBox>>({
    name: "SearchBox",
    isTopAligned: true,
    states: { "~values": { empty: { values: {} }, filled: { values: { name: "Bag", kind: "bag,mug", status: "bag" } } }, isSubmitting: OFF_ON, "~exact": { none: {}, "exact match off": { exactMatch: { value: false, onChange: idle } }, "exact match on": { exactMatch: { value: true, onChange: idle } } } },
    alone: {
      // 누르는 칸이 맨 앞이라 여는 종류마다 칸을 나눈다.
      "~field": {
        text: {},
        select: { values: { status: "bag" }, fields: [{ type: "select", key: "status", label: "Status", options: KINDS }] },
        "multi select": { values: { kind: "bag" }, fields: [{ type: "multiSelect", key: "kind", label: "Kind", options: KINDS }] },
        "date range": { fields: [{ type: "dateRange", key: "ordered", label: "Ordered" }] },
        "single date": { fields: [{ type: "dateSingle", key: "due", label: "Due" }] },
        month: { fields: [{ type: "month", key: "month", label: "Month" }] },
      },
    },
    opens: { by: "click", axes: ["~field"], isDefaultClosed: true },
    width: 460,
    draw: ({ values = {}, ...props }) => (
      <SearchBox
        fields={[{ type: "text", key: "name", label: "Product", placeholder: "Name" }, { type: "multiSelect", key: "kind", label: "Kind", options: KINDS }, { type: "select", key: "status", label: "Status", options: KINDS }]}
        values={values}
        onSearch={idle}
        {...props}
      />
    ),
  }),
  sheet<ComponentProps<typeof ChatMessage>>({
    name: "ChatMessage",
    isTopAligned: true,
    looks: { side: ["received", "sent", "system"], isContinued: OFF_ON, isPlain: OFF_ON },
    alone: { "~content": { text: {}, full: { author: "Maya", avatar: PLUS, time: "09:20", status: "Read" } } },
    width: 210,
    draw: (props) => <ul style={{ display: "flex", flexDirection: "column" }}><ChatMessage {...props}>Make it bigger?</ChatMessage></ul>,
  }),
  sheet<ComponentProps<typeof ChatMessageList> & { isScrolledUp?: boolean }>({
    name: "ChatMessageList",
    isTopAligned: true,
    looks: { isTyping: OFF_ON },
    alone: { "~place": { bottom: {}, "scrolled up": { isScrolledUp: true } } },
    width: 230,
    draw: ({ isScrolledUp = false, ...props }) => {
      const list = <ChatMessageList {...props}><ChatMessage>Make it bigger?</ChatMessage><ChatMessage side="sent">Go for it</ChatMessage>{isScrolledUp && <ChatMessage>On it. The next one ships on Monday.</ChatMessage>}</ChatMessageList>;
      return isScrolledUp ? <ScrolledUp>{list}</ScrolledUp> : list;
    },
  }),
  sheet<ComponentProps<typeof ChatComposer>>({
    name: "ChatComposer",
    states: { "~value": { empty: { value: "" }, filled: { value: "Go for it" } }, "~responding": { none: {}, responding: { isResponding: true, onStop: idle } }, disabled: OFF_ON },
    alone: { isEmptyAllowed: OFF_ON, "~extra": { none: {}, actions: { actions: PLUS }, attachments: { attachments: "receipt.pdf" } } },
    skipped: { readOnly: "textarea에 닿지 않고 바깥 요소의 타입에만 있다" },
    width: 220,
    draw: (props) => <ChatComposer onSend={idle} onValueChange={idle} {...props} />,
  }),
  sheet<ComponentProps<typeof BarChart<Day>>>({
    name: "BarChart",
    isTopAligned: true,
    opens: { by: "hover", on: '[data-ui="chart-bar"]', isInside: true, axes: [] },
    looks: { orientation: ["vertical", "horizontal"], isStacked: OFF_ON },
    alone: { "~values": { none: {}, "values shown": { hasValues: true, series: SERIES.slice(0, 1) } }, "~data": { some: {}, "below zero": { data: BELOW_ZERO, series: SERIES.slice(0, 1) }, empty: { data: [] } } },
    width: 420,
    draw: (props) => <BarChart<Day> aria-label="Orders" data={DAYS} category="day" series={SERIES} {...props} />,
  }),
  sheet<ComponentProps<typeof LineChart<Day>>>({
    name: "LineChart",
    isTopAligned: true,
    opens: { by: "hover", on: '[data-ui="chart-lines"]', isInside: true, axes: [] },
    looks: { hasArea: OFF_ON },
    alone: { "~data": { some: {}, "below zero": { data: BELOW_ZERO, series: SERIES.slice(0, 1) }, empty: { data: [] } } },
    width: 420,
    draw: (props) => <LineChart<Day> aria-label="Orders" data={DAYS} category="day" series={SERIES} {...props} />,
  }),
  sheet<ComponentProps<typeof PieChart>>({
    name: "PieChart",
    isTopAligned: true,
    opens: { by: "hover", on: '[data-ui="chart-legend"] > li', isInside: true, axes: [] },
    looks: { variant: ["pie", "donut"] },
    alone: { "~center": { none: {}, center: { variant: "donut", center: "47" } }, "~data": { some: {}, empty: { data: [] } } },
    width: 420,
    draw: (props) => <PieChart aria-label="Orders" data={SLICES} {...props} />,
  }),
];
