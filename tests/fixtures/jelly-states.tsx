import type { ReactNode } from "react";
import { createRoot } from "react-dom/client";

import { Accordion } from "@/components/accordion";
import { Alert } from "@/components/alert";
import { Avatar } from "@/components/avatar";
import { Badge } from "@/components/badge";
import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { ChatMessage } from "@/components/chat";
import { Checkbox } from "@/components/checkbox";
import { CheckboxGroup } from "@/components/checkbox-group";
import { Chip } from "@/components/chip";
import { CodeBlock } from "@/components/code-block";
import { DatePicker } from "@/components/date-picker";
import { Divider } from "@/components/divider";
import { InfoTooltip } from "@/components/info-tooltip";
import { Input } from "@/components/input";
import { Kbd } from "@/components/kbd";
import { LevelMeter } from "@/components/level-meter";
import { List, ListItem } from "@/components/list";
import { Menu } from "@/components/menu";
import { NumberInput } from "@/components/number-input";
import { Popover } from "@/components/popover";
import { Progress } from "@/components/progress";
import { Radio } from "@/components/radio";
import { RangeSlider } from "@/components/range-slider";
import { Rating } from "@/components/rating";
import { SegmentedControl } from "@/components/segmented-control";
import { MultiSelect, Select } from "@/components/select";
import { Skeleton } from "@/components/skeleton";
import { Slider } from "@/components/slider";
import { Stat } from "@/components/stat";
import { StatusDot } from "@/components/status-dot";
import { Stepper } from "@/components/stepper";
import { MiniTable, Pagination } from "@/components/table";
import { Tabs } from "@/components/tabs";
import { Text } from "@/components/text";
import { toast, ToastProvider } from "@/components/toast";
import { ToggleButton } from "@/components/toggle-button";
import { TreeView } from "@/components/tree-view";
import { Tooltip } from "@/components/tooltip";
import "@/styles/index.css";
import { buildThemeCss, defineTheme, type ThemeInput } from "@/theme";
import { jelly, paper } from "@/themes";

const root = document.documentElement;
/** 글을 담는 면은 종이 테마에서도 잰다. `?theme=paper`로 연다. */
const base = new URLSearchParams(location.search).get("theme") === "paper" ? paper : jelly;
root.dataset.theme = base.name;
/** 앱이 테마를 이어받아 색을 바꾼 것. `?extend=<이름>`으로 연다. 이름은 원본과 같게 두어 같은 자리에 붙인다. */
const EXTENDED: Record<string, Partial<ThemeInput>> = {
  light: { accent: "#8ecae6" },
  middle: { accent: "#0ea5e9" },
  warm: { accent: "#f97316" },
  deep: { accent: "#2563eb" },
  violet: { accent: "#7c3aed" },
  neutral: { neutral: "#7a8b99" },
  both: { accent: "#8ecae6", neutral: "#7a8b99", tokens: { "--color-bg-tooltip": ["var(--jelly-speech, var(--color-primary))", "#23485a"] } },
  tooltip: { tokens: { "--color-bg-tooltip": "#1f2937", "--color-fg-tooltip": "#ffffff" } },
  face: { accent: "#2563eb", tokens: { "--color-bg-tooltip": ["var(--color-primary)", "#23485a"] } },
  text: { accent: "#2563eb", tokens: { "--color-fg-tooltip": "#ffffff" } },
  board: { tokens: { "--color-bg-tooltip": ["#ffffff", "#1d332a"], "--color-fg-tooltip": ["#26251f", "#eef1e6"] } },
};
const extended = EXTENDED[new URLSearchParams(location.search).get("extend") ?? ""];
/** 테마의 CSS는 첫 화면보다 늦게 올 수 있다. `?late`로 열면 테스트가 넣을 때까지 없다. */
const addTheme = () => {
  const style = document.createElement("style");
  style.textContent = buildThemeCss(extended ? defineTheme({ name: base.name, extends: base, ...extended }) : base).css;
  document.head.append(style);
};
if (location.search === "?late") Object.assign(window, { addTheme });
else addTheme();

const nothing = () => {};
const PAIR = [{ value: "a", label: "하나" }, { value: "b", label: "둘" }];
const FRUITS = [{ value: "a", label: "사과", description: "아삭하다" }, { value: "b", label: "배", disabled: true }];

const APPEARANCES = ["filled", "outlined", "transparent"] as const;
const VARIANTS = ["primary", "secondary", "tertiary", "danger"] as const;
/** 버튼은 색이 다른 면에 놓여도 호버와 누름이 보여야 한다. */
const BOXES = (
  <div data-boxes="" style={{ display: "grid", gap: 14, justifyItems: "start" }}>
    <Chip>가방</Chip>
    <Chip onSelectedChange={nothing}>가방</Chip>
    <Badge color="neutral" variant="weak">가방</Badge>
    <Alert color="neutral" className="w-full">가방</Alert>
    <CodeBlock className="w-full" code="npm install" />
    <Stepper orientation="vertical" steps={["1", "2", "3"].map((id) => ({ id, label: "단계" }))} currentStep={0} />
    <ToggleButton>굵게</ToggleButton>
    <Select aria-label="상자" options={PAIR} value="a" onValueChange={nothing} />
    <Select aria-label="오류" options={PAIR} value="" hasError onValueChange={nothing} />
    <SegmentedControl aria-label="상자" options={PAIR} value="a" onValueChange={nothing} />
    <Slider aria-label="상자" className="w-full" value={40} onValueChange={nothing} />
    <Progress className="w-full" value={40} />
    <LevelMeter className="w-full" aria-label="상자" value={40} />
    <Skeleton className="h-6 w-full" />
    <Divider className="w-full" />
    <Card className="w-full" variant="filled">가방</Card>
    <Button variant="danger">지우기</Button>
  </div>
);
const BUTTONS = APPEARANCES.flatMap((appearance) => VARIANTS.map((variant) => (
  <Button key={appearance + variant} size="small" variant={variant} appearance={appearance}>{`${appearance} ${variant}`}</Button>
)));

/** 분홍 면에 놓는 것들. 면이 두 모드 모두 밝아, 제 바탕 없이 어두운 화면의 밝은 글자를 쓰면 묻힌다. 테스트는 `data-part`마다 글자의 대비를 재고, 가는 글자는 흐려진 가장자리만 찍히므로 키운다. */
const part = (name: string, content: ReactNode) => <span key={name} data-part={name} style={{ display: "inline-block", placeSelf: "start", verticalAlign: "top" }}>{content}</span>;
const COLORS = ["neutral", "primary", "success", "warning", "error", "info"] as const;
const SMALL = <span style={{ display: "grid", gridTemplateColumns: "repeat(3, auto)", gap: 4, zoom: 1.6 }}>{[
  part("단축키", <Kbd keys="K" />),
  part("아바타", <Avatar name="가방" />),
  ...COLORS.flatMap((color) => [
    part(`${color} 칩`, <Chip color={color}>가방</Chip>),
    part(`${color} 옅은 배지`, <Badge color={color} variant="weak">가방</Badge>),
    part(`${color} 채운 배지`, <Badge color={color}>가방</Badge>),
  ]),
]}</span>;
/** 제 바탕이 없는 글. 글을 담는 면(말풍선, 툴팁, 토스트)에 놓는다. */
const BARE = <><span style={{ display: "grid", gridTemplateColumns: "repeat(2, auto)", gap: 4, zoom: 1.6 }}>{[
  part("글", <Text>가방</Text>),
  part("옅은 글", <Text color="muted">가방</Text>),
  ...VARIANTS.map((variant) => part(`${variant} 링크`, <Button appearance="link" variant={variant}>가방</Button>)),
  part("상태 점", <StatusDot color="success">가방</StatusDot>),
  part("체크 상자", <CheckboxGroup label="가방" options={PAIR} />),
  part("수치", <Stat label="가방" value="3" />),
  part("고른 줄", <List><ListItem isSelected onClick={nothing}>가방</ListItem></List>),
  part("고르지 않은 줄", <List><ListItem onClick={nothing}>가방</ListItem></List>),
  part("고른 가지", <TreeView aria-label="고름" value="a" items={[{ value: "a", label: "가방" }]} />),
  part("고르지 않은 가지", <TreeView aria-label="고르지 않음" items={[{ value: "a", label: "가방" }]} />),
]}</span><span style={{ display: "grid", gap: 4, zoom: 1.6 }}>{[
  part("명령", <CodeBlock title="가방" code="npm" hasCopyButton={false} />),
  part("채운 카드", <Card variant="filled">가방</Card>),
]}</span></>;
/** 채우거나 그은 표시. 테스트는 `data-mark`마다 채운 것과 빈 것을 견준다. */
const mark = (name: string, content: ReactNode) => <span key={name} data-mark={name} style={{ display: "block", padding: 4, width: 130 }}>{content}</span>;
const MARKS = <span style={{ display: "grid", gridTemplateColumns: "repeat(2, 130px)", gap: 4 }}>{[
  mark("찬 별점", <Rating aria-label="참" value={5} readOnly />),
  mark("빈 별점", <Rating aria-label="빔" value={0} readOnly />),
  mark("찬 레벨", <LevelMeter aria-label="참" value={60} />),
  mark("빈 레벨", <LevelMeter aria-label="빔" value={0} />),
  mark("찬 진행률", <Progress aria-label="참" value={100} />),
  mark("빈 진행률", <Progress aria-label="빔" value={0} />),
  mark("찬 슬라이더", <Slider aria-label="참" value={90} onValueChange={nothing} />),
  mark("빈 슬라이더", <Slider aria-label="빔" value={0} onValueChange={nothing} />),
  mark("찬 범위", <RangeSlider value={[5, 95]} onValueChange={nothing} />),
  mark("빈 범위", <RangeSlider value={[50, 50]} onValueChange={nothing} />),
  mark("탭", <Tabs defaultValue="a" items={PAIR.map((item) => ({ ...item, content: null }))} />),
  ...(["Circle", "Line", "LineTransparent"] as const).map((shape) => { const Box = Checkbox[shape]; return mark(`끈 ${shape}`, <Box aria-label={shape} />); }),
  mark("끈 회색 Line", <Checkbox.Line aria-label="회색" baseColor="neutral" />),
]}</span>;
const LARGE = [
  part("쪽 번호", <Pagination currentPage={1} totalPages={2} onPageChange={nothing} />),
  part("줄", <List><ListItem onClick={nothing} description="아삭하다">가방</ListItem></List>),
  part("접는 줄", <Accordion items={[{ value: "a", title: "가방", content: "아삭하다" }]} defaultValue={["a"]} />),
  ...(["neutral", "success", "warning", "error", "info"] as const).map((color) => part(`${color} 알림`, <Alert color={color}>가방을 챙기세요</Alert>)),
  part("코드 상자", <CodeBlock code="npm install" />),
  part("누르는 카드", <Card variant="filled" title="가방" onClick={nothing} />),
  part("카드", <Card title="가방">설명</Card>),
  part("표", <MiniTable columns={[{ key: "name", header: "이름", accessor: () => "가방" }]} data={[{ name: "가방" }]} fillEmptyRows={false} />),
];

function Case({ name, width = 220, children }: { name: string; width?: number; children: ReactNode }) {
  return <div data-case={name} style={{ padding: 6, width }}>{children}</div>;
}

createRoot(document.getElementById("root")!).render(
  <div data-ready="" className="bg-bg-surface text-fg-default" style={{ display: "flex", flexWrap: "wrap", padding: 8 }}>
    <Case name="토글 버튼"><ToggleButton pressed>굵게</ToggleButton></Case>
    <Case name="칩"><Chip selected onSelectedChange={nothing}>가방</Chip></Case>
    <Case name="범위"><RangeSlider value={[20, 60]} onValueChange={nothing} /></Case>
    <Case name="쪽 번호"><Pagination currentPage={1} totalPages={5} onPageChange={nothing} /></Case>
    <Case name="검색하는 선택칸"><Select aria-label="검색" searchable options={PAIR} value="a" onValueChange={nothing} /></Case>
    {APPEARANCES.flatMap((appearance) => VARIANTS.map((variant) => (
      <Case key={appearance + variant} name={`${appearance} ${variant} 버튼`}><Button variant={variant} appearance={appearance}>저장</Button></Case>
    )))}
    <Case name="채운 카드"><Card variant="filled" title="가방" onClick={nothing} /></Case>
    <Case name="채운 카드 안의 줄"><Card variant="filled"><List><ListItem onClick={nothing}>줄</ListItem></List></Card></Case>
    <Case name="채운 카드 안의 버튼"><Card variant="filled">{BUTTONS}</Card></Case>
    <Case name="고른 카드 안의 버튼"><Card isSelected>{BUTTONS}</Card></Case>
    <Case name="채운 카드 안의 입력칸"><Card variant="filled"><Input aria-label="비활성" disabled /></Card></Case>
    <Case name="채운 카드 안의 상자"><Card variant="filled">{BOXES}</Card></Case>
    <Case name="고른 카드 안의 상자"><Card isSelected>{BOXES}</Card></Case>
    <Case name="비활성 숫자칸"><NumberInput aria-label="수량" value={3} disabled /></Case>
    <Case name="고른 카드"><Card title="가방" onClick={nothing} isSelected /></Case>
    <Case name="고른 라디오"><Radio.Group><Radio.Item name="radio" value="a" checked onChange={nothing}>하나</Radio.Item></Radio.Group></Case>
    <Case name="칸 고름"><SegmentedControl aria-label="칸" options={PAIR} value="a" onValueChange={nothing} /></Case>
    <Case name="칸 고름 비활성"><SegmentedControl aria-label="비활성 칸" options={[{ ...PAIR[0]!, disabled: true }, PAIR[1]!]} value="a" onValueChange={nothing} /></Case>
    <Case name="탭"><Tabs defaultValue="b" items={PAIR.map((item) => ({ ...item, content: null }))} /></Case>
    <Case name="분홍 버튼" width={320}><Button trailingIcon={SMALL} style={{ height: "auto" }}>저장</Button></Case>
    <Case name="분홍 토글" width={320}><ToggleButton pressed style={{ height: "auto" }}>{SMALL}</ToggleButton></Case>
    <Case name="물음표"><InfoTooltip content={<>{SMALL}{BARE}{MARKS}</>} /></Case>
    <Case name="토스트"><Button onClick={() => toast.success(<>{SMALL}{BARE}{MARKS}<ToggleButton pressed>굵게</ToggleButton></>, { duration: Infinity })}>알리기</Button></Case>
    <Case name="오류 토스트"><Button onClick={() => toast.error(<>{BARE}{MARKS}</>, { duration: Infinity })}>망치기</Button></Case>
    <Case name="말풍선 버튼"><ChatMessage side="sent">{part("글", "가방")}{part("버튼", <Button>가방</Button>)}{part("줄", <Progress aria-label="참" value={100} style={{ width: 120 }} />)}{part("투명 버튼", <Button appearance="transparent">가방</Button>)}{part("고른 줄", <List><ListItem isSelected onClick={nothing}>가방</ListItem></List>)}</ChatMessage></Case>
    <Case name="빈 선택칸"><Select aria-label="빈 선택칸" options={PAIR} value="" onValueChange={nothing} /></Case>
    <Case name="비활성 선택칸"><Select aria-label="비활성 선택칸" options={PAIR} value="" disabled onValueChange={nothing} /></Case>
    <Case name="카드 안의 보낸 말풍선"><Card><ChatMessage side="sent"><span style={{ zoom: 1.6 }}>{part("별", <Rating aria-label="별" value={5} readOnly />)}{part("버튼", <Button variant="danger" appearance="transparent">가방</Button>)}</span></ChatMessage></Card></Case>
    <Case name="보낸 말풍선" width={640}><ChatMessage side="sent">{SMALL}{BARE}{MARKS}{LARGE}{BUTTONS}</ChatMessage></Case>
    <Case name="중립 알림 안의 상자"><Alert color="neutral">{BOXES}</Alert></Case>
    <Case name="오류 알림 안의 상자"><Alert color="error">{BOXES}</Alert></Case>
    <Case name="툴팁"><Tooltip content={<>{SMALL}{BARE}{MARKS}</>}><Button variant="tertiary">도움말</Button></Tooltip></Case>
    <Case name="여는 것">
      <Menu trigger={<Button>메뉴</Button>} items={[{ label: "복사" }, { label: "못 고름", disabled: true }, { label: "더", children: [{ label: "안쪽" }] }]} />
      <Menu trigger={<Button>링크</Button>} items={[{ label: "열기", description: "새 창", href: "#open" }, { label: "지우기", description: "되돌릴 수 없음", href: "#remove", isDanger: true }]} />
      <Select aria-label="과일" options={FRUITS} value="" onValueChange={nothing} />
      <MultiSelect aria-label="여럿" showSelectAll options={FRUITS} value={[]} onValueChange={nothing} />
      <DatePicker value="2026-12-24" onValueChange={nothing}><Button>날짜</Button></DatePicker>
      <Popover trigger={<Button>팝오버</Button>} content={<><List><ListItem onClick={nothing}>줄</ListItem></List><Card variant="filled" title="가방" onClick={nothing} />{BUTTONS}</>} />
    </Case>
    <ToastProvider />
  </div>,
);
