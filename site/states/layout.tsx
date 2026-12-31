import { Accordion } from "@thewrong/ui/accordion";
import { AnimatedHeight } from "@thewrong/ui/animated-height";
import { AppShell } from "@thewrong/ui/app-shell";
import { Button } from "@thewrong/ui/button";
import { Card } from "@thewrong/ui/card";
import { Collapsible } from "@thewrong/ui/collapsible";
import { Divider } from "@thewrong/ui/divider";
import { ErrorBoundary } from "@thewrong/ui/error-boundary";
import { Grid } from "@thewrong/ui/grid";
import { PageTitle } from "@thewrong/ui/page-title";
import { SideNav } from "@thewrong/ui/side-nav";
import { SplitPane } from "@thewrong/ui/split-pane";
import { Stack } from "@thewrong/ui/stack";
import { PageHeader, TableCard, TablePageLayout } from "@thewrong/ui/table-page-layout";
import { Text } from "@thewrong/ui/text";
import { Toolbar } from "@thewrong/ui/toolbar";
import { useState, type ComponentProps, type ReactNode } from "react";

import { Frame } from "../Frame";
import { OFF_ON, sheet, type Sheet } from "./define";
import { idle, Opener, PAIR, PLUS, REASON } from "./parts";

const GAPS = ["medium", "none", "xsmall", "small", "large", "xlarge"] as const;
const box = (label: ReactNode, style = {}) => <div key={String(label)} style={{ padding: 6, background: "var(--color-bg-subtle)", ...style }}><Text size="mini">{label}</Text></div>;
const boxes = (count: number) => Array.from({ length: count }, (_, index) => box(index + 1));
const nav = <SideNav aria-label="Menu" sections={[{ items: PAIR }]} value="bag" />;
const IN_TOOLBAR = { width: 460 };

/** 눌러야 깨진다. 처음부터 던지면 볼 때마다 콘솔에 오류가 남는다. */
function Fragile() {
  const [isBroken, setIsBroken] = useState(false);
  if (isBroken) throw new Error("Could not read the price.");
  return <Button size="small" variant="tertiary" onClick={() => setIsBroken(true)}>Break it</Button>;
}

const card: ComponentProps<typeof Card> = { title: "Weekly report", description: "Third week", children: "12 tasks done", footer: <Button size="mini">Open</Button> };

export const layout: Sheet[] = [
  sheet<ComponentProps<typeof Card>>({
    name: "Card",
    isTopAligned: true,
    states: { "~click": { still: {}, clickable: { onClick: idle } }, isSelected: OFF_ON },
    looks: { variant: ["outlined", "elevated", "filled"] },
    alone: {
      padding: ["medium", "none", "small", "large"],
      "~content": { full: {}, "header action": { headerAction: <Button size="mini" variant="tertiary">Edit</Button> }, media: { media: <div style={{ height: 40, background: "var(--color-bg-subtle)" }} /> }, "no title": { title: undefined, description: undefined, footer: undefined } },
    },
    skipped: { titleAs: REASON.tag },
    width: 180,
    draw: (props) => <Card {...({ ...card, ...props } as ComponentProps<typeof Card>)} />,
  }),
  sheet<ComponentProps<typeof Accordion>>({
    name: "Accordion",
    isTopAligned: true,
    states: { "~open": { closed: { value: [] }, open: { value: ["bag"] } }, "~option": { usual: {}, disabled: { items: PAIR.map(({ value, label }) => ({ value, title: label, content: "In stock", disabled: true })) } } },
    alone: { "~icon": { none: {}, icon: { items: PAIR.map(({ value, label }) => ({ value, title: label, content: "In stock", icon: PLUS })) } } },
    skipped: { mode: REASON.behavior, headingLevel: REASON.tag },
    width: 180,
    draw: (props) => <Accordion items={PAIR.map(({ value, label }) => ({ value, title: label, content: "In stock" }))} onValueChange={idle} {...props} />,
  }),
  sheet<ComponentProps<typeof Collapsible>>({
    name: "Collapsible",
    isTopAligned: true,
    looks: { open: OFF_ON },
    skipped: { unmountWhenClosed: "접힌 모양은 같다", fade: "여닫는 움직임만 바꾼다" },
    draw: ({ open = false, ...props }) => <Collapsible open={open} {...props}><Text size="small">Now you see it</Text></Collapsible>,
  }),
  sheet<ComponentProps<typeof AnimatedHeight>>({ name: "AnimatedHeight", isTopAligned: true, draw: (props) => <AnimatedHeight {...props}><Text size="small">Two</Text><Text size="small">lines</Text></AnimatedHeight> }),
  sheet<ComponentProps<typeof Divider>>({
    name: "Divider",
    looks: { orientation: ["horizontal", "vertical"] },
    alone: { "~label": { none: {}, label: { children: "or" } } },
    width: 120,
    draw: (props) => <div style={{ display: "flex", height: 32, alignItems: "center", justifyContent: "center" }}><Divider {...props} style={props.orientation === "vertical" ? undefined : { flex: 1 }} /></div>,
  }),
  sheet<ComponentProps<typeof ErrorBoundary>>({
    name: "ErrorBoundary",
    isTopAligned: true,
    looks: { "~message": { usual: {}, "own message": { message: "Could not read the price.", retryLabel: "Read again" } } },
    opens: { by: "click", isInside: true },
    width: 260,
    draw: (props) => <ErrorBoundary {...props}><Fragile /></ErrorBoundary>,
  }),
  sheet<ComponentProps<typeof Grid>>({
    name: "Grid",
    isTopAligned: true,
    alone: { columns: [1, 2, 3, 4, 5, 6], gap: GAPS, "~fit": { none: {}, "min item width": { minItemWidth: 50 } } },
    width: 180,
    draw: (props) => <Grid columns={props.gap ? 3 : 1} {...props}>{boxes(6)}</Grid>,
  }),
  sheet<ComponentProps<typeof Stack>>({
    name: "Stack",
    isTopAligned: true,
    looks: { direction: ["column", "row", "responsive"], align: [undefined, "start", "center", "end", "stretch", "baseline"] },
    alone: {
      gap: GAPS,
      "~justify": Object.fromEntries((["start", "center", "end", "between"] as const).map((justify) => [justify, { direction: "row", justify }])),
      "~wrap": { nowrap: { wrap: "nowrap" }, wrap: { direction: "row", wrap: "wrap", children: boxes(9) } },
    },
    skipped: { as: REASON.tag },
    width: 170,
    draw: (props) => <Stack {...(props as ComponentProps<typeof Stack>)}>{props.children ?? [box("One"), box("Two", { paddingBlock: 12 }), box("Three")]}</Stack>,
  }),
  sheet<ComponentProps<typeof SplitPane>>({
    name: "SplitPane",
    isTopAligned: true,
    looks: { orientation: ["horizontal", "vertical"], panelSide: ["start", "end"] },
    width: 220,
    draw: (props) => <div style={{ height: 130 }}><SplitPane panelSize={70} minPanelSize={40} minMainSize={40} panel={<Text size="small">Panel</Text>} {...props}><Text size="small">Main</Text></SplitPane></div>,
  }),
  sheet<ComponentProps<typeof PageTitle>>({
    name: "PageTitle",
    looks: { "~subtitle": { none: {}, subtitle: { subtitle: "47 open" } } },
    draw: (props) => <PageTitle title="Orders" {...props} />,
  }),
  sheet<ComponentProps<typeof AppShell>>({
    name: "AppShell",
    isTopAligned: true,
    looks: { "~parts": { all: {}, "no footer": { footer: undefined }, "no side menu": { sidebar: undefined } } },
    alone: { open: OFF_ON },
    skipped: { defaultOpen: "open과 모양이 같다" },
    width: 380,
    // 옆 메뉴의 패널은 768px보다 좁은 화면에만 뜨고 넓으면 바로 닫히므로, 저절로 여는 칸(`opens`)이 아니다.
    draw: ({ open, ...props }) => {
      const shell = (overlay = {}) => <Frame height={190} scale={0.5}><AppShell className="h-full min-h-0" header={<Text weight="semibold">My workspace</Text>} sidebar={nav} footer="Terms" {...props} {...overlay}><Text>Content</Text></AppShell></Frame>;
      return <Stack gap="small">{open === undefined ? shell() : <Opener label="Open the side menu (narrow screens)">{shell}</Opener>}</Stack>;
    },
  }),
  sheet<ComponentProps<typeof TablePageLayout>>({ name: "TablePageLayout", isTopAligned: true, width: 380, draw: () => <Frame height={190} scale={0.5}><TablePageLayout><PageHeader title="Orders" /><TableCard><Text>47 orders</Text></TableCard></TablePageLayout></Frame> }),
  sheet<ComponentProps<typeof PageHeader>>({
    name: "PageHeader",
    isTopAligned: true,
    looks: { "~actions": { none: {}, actions: { children: <Button size="small">Add order</Button> } } },
    width: 300,
    draw: (props) => <PageHeader title="Orders" {...props} />,
  }),
  sheet<ComponentProps<typeof TableCard>>({ name: "TableCard", isTopAligned: true, width: 260, draw: () => <TableCard><Text>47 orders</Text></TableCard> }),
  sheet<ComponentProps<typeof Toolbar>>({
    name: "Toolbar",
    isTopAligned: true,
    ...IN_TOOLBAR,
    draw: () => <Toolbar><Toolbar.Title>Orders</Toolbar.Title><Toolbar.Summary totalElements={47} /><Toolbar.Left><Button size="small" variant="tertiary">Filter</Button></Toolbar.Left><Toolbar.Right><Button size="small">Add order</Button></Toolbar.Right></Toolbar>,
  }),
  sheet<ComponentProps<typeof Toolbar.Title>>({ name: "Toolbar.Title", draw: () => <Toolbar><Toolbar.Title>Orders</Toolbar.Title></Toolbar> }),
  sheet<ComponentProps<typeof Toolbar.Summary>>({
    name: "Toolbar.Summary",
    looks: { collapsible: OFF_ON, "~total": { number: { totalElements: 47 }, prefix: { totalElements: 47, totalPrefix: "Paid" } } },
    skipped: { defaultCollapsed: "좁은 화면에서 처음 접어 둘지만 정한다" },
    width: 300,
    draw: (props) => <Toolbar><Toolbar.Summary {...props}><Toolbar.Summary.Item variant="success">12 paid</Toolbar.Summary.Item></Toolbar.Summary></Toolbar>,
  }),
  sheet<ComponentProps<typeof Toolbar.Summary.Item>>({
    name: "Toolbar.Summary.Item",
    looks: { variant: ["neutral", "info", "success", "warning", "error", "danger"] },
    draw: (props) => <Toolbar.Summary.Item {...props}>12 orders</Toolbar.Summary.Item>,
  }),
  sheet<ComponentProps<typeof Toolbar.Left>>({ name: "Toolbar.Left", ...IN_TOOLBAR, draw: () => <Toolbar><Toolbar.Left><Button size="small" variant="tertiary">Filter</Button></Toolbar.Left></Toolbar> }),
  sheet<ComponentProps<typeof Toolbar.Right>>({
    name: "Toolbar.Right",
    skipped: { collapseOnMobile: "좁은 화면에서만 버튼 하나로 묶인다" },
    ...IN_TOOLBAR,
    draw: (props) => <Toolbar><Toolbar.Right {...props}><Button size="small">Add order</Button></Toolbar.Right></Toolbar>,
  }),
  sheet<ComponentProps<typeof Toolbar.MenuItem>>({
    name: "Toolbar.MenuItem",
    states: { disabled: OFF_ON },
    looks: { "~icon": { none: {}, icon: { icon: PLUS } } },
    width: 140,
    draw: (props) => <Toolbar.MenuItem onClick={idle} {...props}>Print</Toolbar.MenuItem>,
  }),
];
