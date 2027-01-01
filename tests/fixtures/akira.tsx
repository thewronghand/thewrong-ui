import { useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";

import { showActionToast } from "@/components/action-toast";
import { Accordion } from "@/components/accordion";
import { Alert } from "@/components/alert";
import { Autocomplete } from "@/components/autocomplete";
import { Badge } from "@/components/badge";
import { BottomSheet } from "@/components/bottom-sheet";
import { Button } from "@/components/button";
import { ButtonGroup } from "@/components/button-group";
import { Card } from "@/components/card";
import { ChatMessage, ChatMessageList } from "@/components/chat";
import { LineChart, PieChart } from "@/components/chart";
import { Checkbox } from "@/components/checkbox";
import { Chip } from "@/components/chip";
import { DateInput } from "@/components/date-input";
import { DateRangePicker } from "@/components/date-picker";
import { Drawer } from "@/components/drawer";
import { EditableText } from "@/components/editable-text";
import { IconButton } from "@/components/icon-button";
import { Input } from "@/components/input";
import { List, ListItem } from "@/components/list";
import { CodeBlock } from "@/components/code-block";
import { LoadingOverlay } from "@/components/loading-overlay";
import { LoadingSpinner, Spinner } from "@/components/loading-spinner";
import { Menu } from "@/components/menu";
import { Modal } from "@/components/modal";
import { MonthRangePicker } from "@/components/month-range-picker";
import { Popover } from "@/components/popover";
import { Radio } from "@/components/radio";
import { Progress } from "@/components/progress";
import { RangeSlider } from "@/components/range-slider";
import { SearchBox } from "@/components/search-box";
import { SegmentedCodeInput } from "@/components/segmented-code-input";
import { MultiSelect, Select } from "@/components/select";
import { SideNav } from "@/components/side-nav";
import { SegmentedControl } from "@/components/segmented-control";
import { Slider } from "@/components/slider";
import { SpeedDial } from "@/components/speed-dial";
import { SplitPane } from "@/components/split-pane";
import { Stat } from "@/components/stat";
import { StatusDot } from "@/components/status-dot";
import { StatusText } from "@/components/status-text";
import { Switch } from "@/components/switch";
import { ColumnPresetSelector, Pagination } from "@/components/table";
import { TableCheckbox } from "@/components/table-checkbox";
import { Tabs } from "@/components/tabs";
import { Heading, Text } from "@/components/text";
import { Timeline } from "@/components/timeline";
import { Textarea } from "@/components/textarea";
import { TimeInput } from "@/components/time-picker";
import { ThemeScope } from "@/components/theme-scope";
import { toast, ToastProvider } from "@/components/toast";
import { ToggleButton } from "@/components/toggle-button";
import { Toolbar } from "@/components/toolbar";
import { TreeView } from "@/components/tree-view";
import "@/styles/index.css";
import "@/themes/fonts/akira.css";
import { buildThemeCss, defineTheme } from "@/theme";
import { akira } from "@/themes";

const query = new URLSearchParams(location.search);
const accent = query.get("accent");
const theme = accent ? defineTheme({ name: "akira-accent", extends: akira, accent }) : akira;
const style = document.createElement("style");
style.textContent = buildThemeCss(theme).css;
document.head.append(style);
document.documentElement.dataset.theme = theme.name;
document.documentElement.dir = query.get("dir") ?? "ltr";
document.documentElement.classList.toggle("dark", query.has("dark"));

const PAIR = [{ value: "a", label: "하나" }, { value: "b", label: "둘" }];
const nothing = () => {};

/** 누른 횟수를 적어 두어, 떠 있는 버튼의 끝을 눌러도 클릭이 되는지 본다. */
const count = (name: string) => () => {
  document.documentElement.dataset[name] = String(Number(document.documentElement.dataset[name] ?? 0) + 1);
};
function Case({ name, children }: { name: string; children: ReactNode }) {
  return <div data-case={name} className="p-5">{children}</div>;
}

const COLORS = ["neutral", "primary", "success", "warning", "error", "info"] as const;
const CHART_COLORS = [1, 2, 3, 4, 5, 6] as const;
const LEVEL = ["a", "b"].map((name) => ({ name, value: 5 }));
const VARIANTS = ["primary", "secondary", "tertiary", "danger"] as const;
const kind = (name: string, of: string, content: ReactNode) => <div key={of} data-kind={name} data-of={of} style={{ padding: 10 }}>{content}</div>;
/** 갈래마다 다르게 보여야 하는 것. `?kinds`이면 이것만 그린다. */
const Kinds = () => (
  <main data-ready="" className="p-6">
    <div className="flex">{COLORS.map((color) => kind("칩", color, <Chip color={color}>가방</Chip>))}</div>
    <div className="flex">{(["neutral", "success", "warning", "error", "info"] as const).map((color) => kind("고른 칩", color, <Chip color={color} selected onSelectedChange={nothing}>가방</Chip>))}</div>
    <div className="flex">{(["fill", "weak"] as const).flatMap((variant) => COLORS.map((color) => kind("배지", `${variant} ${color}`, <Badge color={color} variant={variant}>가방</Badge>)))}</div>
    {(["filled", "outlined", "transparent"] as const).map((appearance) => <div key={appearance} className="flex">{VARIANTS.map((variant) => kind(`버튼 ${appearance}`, variant, <Button appearance={appearance} variant={variant}>가방</Button>))}</div>)}
    <div className="flex">{VARIANTS.map((variant) => kind("아이콘 버튼", variant, <IconButton aria-label={variant} variant={variant}>+</IconButton>))}</div>
    <div className="flex">{VARIANTS.map((variant) => <div key={variant} data-off={variant} style={{ padding: 10 }}><IconButton aria-label={variant} variant={variant} disabled>+</IconButton><Button appearance="transparent" variant={variant} disabled>가방</Button><Button appearance="link" variant={variant === "tertiary" ? "secondary" : variant} disabled>가방</Button></div>)}</div>
    <div className="flex">{(["primary", "secondary", "danger"] as const).map((variant) => kind("링크", variant, <Button appearance="link" variant={variant}>가방</Button>))}</div>
    <div className="flex">{(["default", "success", "warning", "error"] as const).map((color) => kind("글", color, <Text color={color}>가방</Text>))}</div>
    <div className="flex">{(["default", "success", "warning", "error"] as const).map((color) => kind("제목", color, <Heading level={4} color={color}>가방</Heading>))}</div>
    <div className="flex">{(["success", "error"] as const).map((color) => kind("지표", color, <Stat label="값" value="1" change="3" trend="up" changeColor={color} />))}</div>
    {([["상태 글", undefined], ["아이콘을 바꾼 상태 글", <i key="own">+</i>], ["아이콘을 숨긴 상태 글", null]] as const).map(([name, icon]) => <div key={name} className="flex">{(["neutral", "success", "warning", "error", "info"] as const).map((color) => kind(name, color, <StatusText color={color} icon={icon}>가방</StatusText>))}</div>)}
    <div className="flex">{(["neutral", "success", "warning", "error", "info"] as const).map((variant) => kind("요약", variant, <Toolbar.Summary.Item variant={variant}>가방</Toolbar.Summary.Item>))}</div>
    <div className="flex">{COLORS.map((color) => kind("상태 점", color, <StatusDot color={color} size="medium">가방</StatusDot>))}</div>
    <div className="flex">{COLORS.map((color) => kind("시간순", color, <Timeline items={[{ title: "가방", color }]} />))}</div>
    <div className="flex">{COLORS.map((color) => kind("시간순 아이콘", color, <Timeline items={[{ title: "가방", color, icon: <i>+</i> }]} />))}</div>
    <div className="flex">{CHART_COLORS.map((color) => kind("선", `${color}`, <LineChart aria-label="선" height={60} style={{ width: 160 }} data={LEVEL} category="name" series={[{ key: "value", label: "값", color }]} />))}</div>
    <div className="flex">{CHART_COLORS.map((color) => kind("원", `${color}`, <PieChart aria-label="원" diameter={90} data={[{ label: "값", value: 1, color }]} />))}</div>
    <div className="flex">{(["outlined", "elevated", "filled"] as const).map((variant) => kind("카드", variant, <Card variant={variant} style={{ width: 160 }}>가방</Card>))}</div>
    <div className="flex">{(["primary", "secondary"] as const).flatMap((color) => ([["네모", Checkbox.Line], ["선", Checkbox.LineTransparent]] as const).map(([name, Box]) => kind("체크", `${name} ${color}`, <Box baseColor={color} checked onCheckedChange={nothing} aria-label={color} />)))}</div>
  </main>
);

const NOW = new Date();
const monthFromNow = (count: number) => { const at = new Date(NOW.getFullYear(), NOW.getMonth() + count); return { year: at.getFullYear(), month: at.getMonth() + 1 }; };
/** 라벨이 선에 끼는 칸, 가린 번호 칸, 이어 붙인 버튼. `?labels`이면 이것만 그린다. */
const Labels = () => (
  <main data-ready="" className="grid grid-cols-2 items-start gap-6 p-6" style={{ width: 700 }}>
    <Case name="입력"><Input label="받는 사람" labelMode="floating" defaultValue="가방" /></Case>
    <Case name="틀린 입력"><Input label="받는 사람" labelMode="floating" defaultValue="가방" hasError /></Case>
    <Case name="하나 고르기"><Select label="종류 고르기" labelMode="floating" options={PAIR} value="a" onValueChange={nothing} /></Case>
    <Case name="여럿 고르기"><MultiSelect label="종류 고르기" labelMode="floating" options={PAIR} value={["a"]} onValueChange={nothing} /></Case>
    <Case name="날짜"><DateInput label="받는 날" value="2026-12-29" onValueChange={nothing} /></Case>
    <Case name="검색"><SearchBox fields={[{ type: "text", key: "word", label: "검색어 적기" }]} values={{ word: "가방" }} onSearch={nothing} /></Case>
    <Case name="지우는 칩"><Chip onSelectedChange={nothing} onRemove={nothing}>가방</Chip></Case>
    {(["horizontal", "vertical"] as const).map((orientation) => <Case key={orientation} name={orientation}><ButtonGroup orientation={orientation} aria-label={orientation}>{["일", "주", "월"].map((name) => <Button key={name} appearance="outlined" style={{ width: 80 }}>{name}</Button>)}</ButtonGroup></Case>)}
    {["14:30:20", "00:00:00"].map((time) => <Case key={time} name={time}><div style={{ width: 130 }}><TimeInput aria-label="시각" precision="second" value={time} onValueChange={nothing} /></div></Case>)}
    <Case name="번호"><div style={{ width: 400 }}><SegmentedCodeInput aria-label="번호" length={6} masked value="123" onValueChange={nothing} /></div></Case>
  </main>
);

/** 잉크로 찬 것 안에 놓은 배지와 점. `?inside`이면 이것만 그린다. */
const Inside = () => {
  const mark = (color: (typeof COLORS)[number]) => <StatusDot color={color} size="medium" aria-label={color} />;
  const badge = (color: (typeof COLORS)[number]) => <Badge color={color} variant="weak">3</Badge>;
  const items = COLORS.map((color) => ({ value: color, label: "가방", icon: mark(color), badge: badge(color) }));
  const each = (name: string, draw: (color: (typeof COLORS)[number]) => ReactNode) => COLORS.map((color) => <div key={name + color} data-inside={`${name} ${color}`} className="p-2">{draw(color)}</div>);
  return (
    <main data-ready="" className="grid grid-cols-6 items-start gap-1 p-4">
      {each("지금 줄", (color) => <SideNav aria-label={color} value={color} sections={[{ items: items.filter(({ value }) => value === color) }]} />)}
      {each("고른 탭", (color) => <Tabs aria-label={color} value="a" onValueChange={nothing} items={[{ value: "a", label: <>{mark(color)}{badge(color)}</>, content: null }]} />)}
      {each("주 버튼", (color) => <Button>{mark(color)}{badge(color)}</Button>)}
      {each("눌린 토글", (color) => <ToggleButton defaultPressed>{mark(color)}{badge(color)}</ToggleButton>)}
      {each("고른 칩", (color) => <Chip selected onSelectedChange={nothing}>{mark(color)}{badge(color)}</Chip>)}
      {each("고른 카드 안의 지금 줄", (color) => <Card variant="filled"><SideNav aria-label={color} value={color} sections={[{ items: items.filter(({ value }) => value === color) }]} /></Card>)}
      {each("겹친 카드 안의 주 버튼", (color) => <Card variant="filled"><Card variant="filled"><Button>{mark(color)}{badge(color)}</Button></Card></Card>)}
      {each("세 겹 카드 안의 지금 줄", (color) => <Card variant="filled"><Card variant="filled"><Card variant="filled"><SideNav aria-label={color} value={color} sections={[{ items: items.filter(({ value }) => value === color) }]} /></Card></Card></Card>)}
      {each("카드 안의 고른 줄 안의 버튼", (color) => <Card variant="filled"><List><ListItem isSelected><Button>{mark(color)}{badge(color)}</Button></ListItem></List></Card>)}
      {each("주 버튼 안의 채운 배지", (color) => <Button><Badge color={color}>{mark(color)}{badge(color)}</Badge></Button>)}
      {([["바탕", false], ["카드", true]] as const).flatMap(([place, isInCard]) => ([...COLORS, "secondary"] as const).map((color) => {
        const content = <Badge color={color}><StatusDot color="success" size="medium">글</StatusDot></Badge>;
        return <div key={place + color} data-inside={`${place}의 채운 배지 ${color}`} className="p-2">{isInCard ? <Card variant="filled">{content}</Card> : content}</div>;
      }))}
      <Case name="겹친 카드"><Card variant="filled"><Card variant="filled" title="안쪽" onClick={nothing}>본문</Card></Card></Case>
      <Case name="카드 하나"><Card variant="filled" title="하나" onClick={nothing}>본문</Card></Case>
      <Case name="누르는 바깥 카드"><Card variant="filled" title="바깥" onClick={nothing}>본문<Card variant="filled">안쪽</Card></Card></Case>
      <Case name="위험한 링크"><Button appearance="link" variant="danger">가방 지우기</Button><p>아랫줄</p></Case>
      <Case name="띄운 링크"><div className="space-y-4">{(["primary", "danger"] as const).map((variant) => <Button key={variant} appearance="link" variant={variant}>가방</Button>)}<p>아랫줄</p></div></Case>
      <Case name="라디오"><Radio.Group aria-label="라디오">{PAIR.map(({ value, label }) => <Radio.Item key={value} name="r" value={value} checked={value === "a"} onChange={nothing}>{label}</Radio.Item>)}</Radio.Group></Case>
    </main>
  );
};

/** 상태만 다른 둘. `?twins`이면 이것만 그린다. */
const accordion = (disabled: boolean) => <Accordion items={[{ value: "a", title: "가방", content: "내용", disabled }]} />;
const search = (value: boolean) => <SearchBox fields={[{ type: "text", key: "word", label: "이름" }]} values={{ word: "" }} onSearch={nothing} exactMatch={{ value, onChange: nothing }} />;
const preset = (activePreset: 1 | 2) => <ColumnPresetSelector columns={[{ key: "name", header: "이름" }]} columnOrder={[]} hiddenColumns={[]} columnWidths={{}} isDirty={false} activePreset={activePreset} hasPreset={() => true} onApplyPreset={nothing} onSaveActivePreset={() => true} onResetActivePreset={nothing} onColumnOrderChange={nothing} onHiddenColumnsChange={nothing} onSetColumnWidth={nothing} />;
const segments = (disabled: boolean, off?: string) => <SegmentedControl aria-label="보기" value="a" onValueChange={nothing} disabled={disabled} options={PAIR.map((option) => ({ ...option, disabled: option.value === off }))} />;
const stoppedRow = (isSelected: boolean) => <List><ListItem onClick={nothing} disabled isSelected={isSelected}>가방</ListItem></List>;
const stoppedBranch = (value: string) => <TreeView aria-label="트리" value={value} onValueChange={nothing} items={[{ value: "a", label: "가방", disabled: true, children: [{ value: "c", label: "안쪽" }] }]} />;
const TWINS: Record<string, [ReactNode, ReactNode]> = {
  "표의 열 프리셋": [preset(1), preset(2)],
  "나눠진 고르기의 비활성": [segments(false), segments(true)],
  "고르지 않은 칸의 비활성": [segments(false), segments(false, "b")],
  "고른 칸의 비활성": [segments(false), segments(false, "a")],
  "채운 카드의 고름": [<div key="off" className="p-2"><Card variant="filled">가방</Card></div>, <div key="on" className="p-2"><Card variant="filled" isSelected>가방</Card></div>],
  "끈 트리 줄의 고름": [stoppedBranch("b"), stoppedBranch("a")],
  "끈 줄의 고름": [stoppedRow(false), stoppedRow(true)],
  "끈 슬라이더의 눈금": [<Slider aria-label="음량" defaultValue={40} min={0} max={100} disabled />, <Slider aria-label="음량" defaultValue={40} min={0} max={100} snapPoints={[0, 25, 50, 75, 100]} disabled />],
  "끈 아코디언": [accordion(false), accordion(true)],
  "정확히 일치": [search(true), search(false)],
  "빈 글의 비활성": [<EditableText key="on" aria-label="글" value="" placeholder="가방 이름" onCommit={nothing} />, <EditableText key="off" aria-label="글" value="" placeholder="가방 이름" onCommit={nothing} disabled />],
  "진행률의 크기": [<Progress key="m" value={50} aria-label="진행" />, <Progress key="s" value={50} size="small" aria-label="진행" />],
  ...Object.fromEntries((["box", "line", "big", "hero"] as const).map((variant) => [`오류인 ${variant}의 읽기 전용`, [<Input key="on" aria-label="글" variant={variant} defaultValue="값" hasError />, <Input key="off" aria-label="글" variant={variant} defaultValue="값" hasError readOnly />]])),
};
const pickedCard = (isSelected: boolean) => <Card variant="filled" title="가방" onClick={nothing} isSelected={isSelected} />;
/** 가리킨 채로도 고름이나 위험이 갈려야 하는 것. */
const HOVERED: Record<string, (isSelected: boolean) => ReactNode> = {
  "채운 카드": pickedCard,
  "겹친 채운 카드": (isSelected) => <Card variant="filled">{pickedCard(isSelected)}</Card>,
  "위험한 글 버튼": (isDanger) => <Button appearance="transparent" variant={isDanger ? "danger" : "primary"} display="block">가방</Button>,
  "위험한 링크": (isDanger) => <Button appearance="link" variant={isDanger ? "danger" : "primary"} display="block">가방</Button>,
  "위험한 아이콘 버튼": (isDanger) => <div className="flex justify-center"><IconButton aria-label="가방" variant={isDanger ? "danger" : "primary"}>+</IconButton></div>,
  "지금 줄": (isSelected) => <SideNav aria-label="메뉴" value={isSelected ? "a" : "b"} sections={[{ items: [{ value: "a", label: "가방" }] }]} />,
  "트리의 줄": (isSelected) => <TreeView aria-label="트리" value={isSelected ? "a" : "b"} onValueChange={nothing} items={[{ value: "a", label: "가방" }]} />,
};
const Twins = () => (
  <main data-ready="" className="flex flex-col gap-3 p-4">
    {Object.entries(TWINS).map(([name, pair]) => <div key={name} data-twins={name} className="flex gap-6">{pair.map((node, index) => <div key={index} style={{ width: 320 }}>{node}</div>)}</div>)}
    {Object.entries(HOVERED).map(([name, draw]) => <div key={name} data-hovered={name} className="flex gap-6">{[false, true].map((isSelected) => <div key={`${isSelected}`} style={{ width: 320, padding: 8 }}>{draw(isSelected)}</div>)}</div>)}
    <div data-plain=""><ChatMessage isPlain>긴 답변</ChatMessage></div>
    <div data-confirm="" className="flex justify-end gap-2" style={{ width: 320 }}><Button appearance="outlined" onClick={count("cancelled")}>취소</Button><Button variant="danger" clickThrottleMs={1000} onClick={count("removed")}>삭제</Button></div>
    {(["filled", "outlined", "transparent"] as const).map((appearance) => <div key={appearance} className="flex gap-3">{VARIANTS.map((variant) => <div key={variant} data-stopped={`${appearance} ${variant}`} className="flex gap-1"><Button appearance={appearance} variant={variant}>가방</Button><Button appearance={appearance} variant={variant} disabled>가방</Button><Button as="a" href="#" appearance={appearance} variant={variant} disabled>가방</Button></div>)}</div>)}
  </main>
);

/** 열어서 보는 목록. `?lists`이면 이것만 그린다. */
const ROWS = [{ value: "a", label: "고른 줄" }, { value: "b", label: "다른 줄" }, { value: "c", label: "끈 줄", description: "까닭", disabled: true }];
const Lists = () => (
  <main data-ready="" className="flex gap-6 p-6">
    <Case name="하나"><Select aria-label="하나" options={ROWS} value="a" onValueChange={nothing} /></Case>
    <Case name="여럿"><MultiSelect aria-label="여럿" options={ROWS} value={["a"]} onValueChange={nothing} /></Case>
    <Case name="검색"><SearchBox fields={[{ type: "multiSelect", key: "kind", label: "종류", options: ROWS.slice(0, 2) }]} values={{ kind: "a" }} onSearch={nothing} /></Case>
    <Case name="안쪽 메뉴"><Menu items={[{ label: "여는 줄", children: [{ label: "안쪽 줄", onSelect: nothing }] }, { label: "다른 줄", onSelect: nothing }]} trigger={<Button>메뉴</Button>} /></Case>
    <Case name="제안"><Autocomplete aria-label="제안" options={ROWS} /></Case>
  </main>
);

/** 내용이 긴 창(`?tall`)과 여러 스크롤 영역(`?long`). `theme-scroll.test.mjs`가 연다. */
function Opener({ name, children }: { name: string; children: (overlay: { open: boolean; onOpenChange: (open: boolean) => void }) => ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  return <><Button onClick={() => setIsOpen(true)}>{name}</Button>{children({ open: isOpen, onOpenChange: setIsOpen })}</>;
}
const tall = <><p>본문</p><Button>안쪽</Button><div style={{ height: 3000 }} /></>;
const Scrolls = () => (
  <main data-ready="" className="p-6">
    {query.has("long") && <div style={{ width: 600 }}><Textarea aria-label="소개" defaultValue={"줄\n".repeat(60)} /><div style={{ height: 160 }}><SplitPane panel={<div style={{ height: 2000 }} />} defaultPanelSize={200}><div style={{ height: 2000 }} /></SplitPane></div></div>}
    <Opener name="모달">{(overlay) => <Modal {...overlay} title="모달">{tall}</Modal>}</Opener>
    <Opener name="드로어">{(overlay) => <Drawer {...overlay} title="드로어" widthPx={300}>{tall}</Drawer>}</Opener>
    <Opener name="시트">{(overlay) => <BottomSheet {...overlay} title="시트">{tall}</BottomSheet>}</Opener>
    <Popover trigger={<Button>팝오버</Button>} content={<div className="ui-scrollbar" style={{ height: 200, overflow: "auto" }}>{tall}</div>} />
  </main>
);

/** 묻는 토스트, 앱의 내용을 바로 넣은 탭, 낮은 덮개. `?holders`이면 이것만 그린다. */
const Holders = () => (
  <ToastProvider>
    <main data-ready="" className="flex flex-col gap-6 p-6" style={{ width: 500 }}>
      <div className="flex gap-3">{(["warning", "info", "danger"] as const).map((tone) => <Button key={tone} onClick={() => showActionToast({ message: "가방", tone, backdrop: false, actions: [{ label: "그대로", onClick: nothing }] })}>{tone}</Button>)}</div>
      <Tabs aria-label="탭" defaultValue="a" items={[
        { value: "a", label: "처음", content: "글" },
        { value: "b", label: "스피너", content: <Spinner /> },
        { value: "c", label: "코드", content: <CodeBlock code={"줄\n".repeat(200)} maxHeight={160} /> },
        { value: "d", label: "상자", content: <div><div className="ui-scrollbar" style={{ height: 160, overflow: "auto" }}><div style={{ height: 3000 }} /></div></div> },
      ]} />
      <div data-case="좁은 덮개" style={{ width: 120 }}><LoadingOverlay loading><div style={{ height: 160 }}>내용</div></LoadingOverlay></div>
      <div data-case="낮은 덮개"><LoadingOverlay loading><div style={{ height: 60 }}>내용</div></LoadingOverlay></div>
      <div data-case="긴 덮개"><LoadingOverlay loading><div style={{ height: 2500 }}>내용</div></LoadingOverlay></div>
      <p>아랫줄</p>
    </main>
  </ToastProvider>
);

/** 화면의 일부에만 켠 테마. `?scope`이면 이것만 그린다. */
const Scoped = () => {
  const picked = <><SegmentedControl aria-label="보기" value="a" onValueChange={nothing} options={PAIR} /><Tabs aria-label="탭" defaultValue="a" items={PAIR.map((item) => ({ ...item, content: null }))} /></>;
  return (
    <main data-ready="" className="grid grid-cols-2 gap-6 p-6">
      <Case name="그대로"><ThemeScope>{picked}</ThemeScope></Case>
      {(["dark", "light"] as const).map((mode) => <Case key={mode} name={mode}><ThemeScope mode={mode}>{picked}</ThemeScope></Case>)}
    </main>
  );
};

/** 앱이 제 바탕을 깐 글과 이모지. `?own`이면 이것만 그린다. */
const own = <b data-own="" style={{ background: "#fff", color: "#000", padding: "0 6px" }}>3</b>;
const FACES = ["😀", "😢"];
const Own = () => (
  <main data-ready="" className="grid grid-cols-3 items-start gap-4 p-6">
    <Case name="빈 버튼"><Button appearance="outlined">알림 {own}</Button></Case>
    <Case name="찬 버튼"><Button>알림 {own}</Button></Case>
    <Case name="빈 칩"><Chip onSelectedChange={nothing}>알림 {own}</Chip></Case>
    <Case name="고른 칩"><Chip selected onSelectedChange={nothing}>알림 {own}</Chip></Case>
    <Case name="줄"><SideNav aria-label="줄" value="b" sections={[{ items: [{ value: "a", label: <>알림 {own}</> }] }]} /></Case>
    <Case name="지금 줄"><SideNav aria-label="지금 줄" value="a" sections={[{ items: [{ value: "a", label: <>알림 {own}</> }] }]} /></Case>
    {FACES.map((face) => <Case key={`토글${face}`} name={`토글 ${face}`}><ToggleButton>{face}</ToggleButton></Case>)}
    {FACES.map((face) => <Case key={`버튼${face}`} name={`버튼 ${face}`}><Button>{face}</Button></Case>)}
    {FACES.map((face) => <Case key={`칩${face}`} name={`칩 ${face}`}><Chip selected onSelectedChange={nothing}>{face}</Chip></Case>)}
    {FACES.map((face) => <Case key={`트리${face}`} name={`트리 ${face}`}><TreeView aria-label={face} value="a" onValueChange={nothing} items={[{ value: "a", label: "가방", icon: face }]} /></Case>)}
    <Case name="동작"><Select aria-label="동작" options={[{ value: "a", label: "하나", action: { icon: "■", label: "고치기", onAction: nothing } }]} value="" onValueChange={nothing} /></Case>
  </main>
);

/** 끈 것, 고대비, 토스트. `?more`이면 이것만 그린다. */
const More = () => (
  <ToastProvider>
    <main data-ready="" className="flex flex-wrap items-start gap-6 p-6">
      {([["빈 칸", {}], ["고름", { checked: true }], ["일부", { indeterminate: true }]] as const).map(([name, state]) => <Case key={name} name={name}><TableCheckbox checked={false} {...state} disabled ariaLabel={name} /></Case>)}
      <Case name="눈금"><div style={{ width: 240 }}><Slider aria-label="눈금" defaultValue={20} snapPoints={[50]} /></div></Case>
      <Case name="범위"><div style={{ width: 240 }}><RangeSlider aria-label="범위" value={[20, 70]} onValueChange={nothing} /></div></Case>
      <Case name="끈 입력"><Input label="이름" labelMode="floating" defaultValue="가방" disabled /></Case>
      <Case name="끈 선택"><Select label="종류" labelMode="floating" options={PAIR} value="a" disabled onValueChange={nothing} /></Case>
      <Case name="끈 스위치"><Switch disabled aria-label="끔" /><Switch disabled defaultChecked aria-label="켬" /></Case>
      <Card padding="large" title="큰 카드" onClick={nothing} style={{ width: 200 }}>본문</Card>
      <Case name="쪽"><Pagination currentPage={1} totalPages={3} onPageChange={nothing} /></Case>
      <Case name="목록"><List><ListItem onClick={nothing}>누르는 줄</ListItem></List></Case>
      <Case name="달"><MonthRangePicker value={{ from: monthFromNow(-3), to: monthFromNow(-1) }} onValueChange={nothing}><Button>달 고르기</Button></MonthRangePicker></Case>
      <Case name="날"><DateRangePicker value={{ from: "2026-12-24", to: "2027-01-02" }} onValueChange={nothing}><Button>날 고르기</Button></DateRangePicker></Case>
      <Case name="지우는 버튼"><Button appearance="outlined" variant="danger">지우기</Button></Case>
      <Case name="읽기 전용 전"><DateInput aria-label="날" value="2026-12-29" onValueChange={nothing} /></Case>
      <Case name="읽기 전용 후"><DateInput aria-label="날" value="2026-12-29" readOnly /></Case>
      <Case name="토스트"><Button onClick={() => { for (const id of ["하나", "둘", "셋"]) toast(id, { id, duration: Infinity }); }}>알리기</Button></Case>
    </main>
  </ToastProvider>
);

function App() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState(12);
  const [range, setRange] = useState<[number, number]>([20, 70]);
  return (
    <main data-ready="" className="flex flex-wrap items-start gap-4 p-6">
      <Case name="filled"><Button onClick={count("filled")}>저장</Button></Case>
      <Case name="outlined"><Button appearance="outlined" onClick={count("outlined")}>취소</Button></Case>
      <Case name="big"><Button size="large" onClick={count("big")}>내놓기 시작</Button></Case>
      <Case name="icon"><IconButton aria-label="고치기" appearance="outlined" onClick={count("icon")}>+</IconButton></Case>
      <Case name="chip"><Chip onSelectedChange={count("chip")}>가방</Chip></Case>
      <Case name="toggle"><ToggleButton onPressedChange={count("toggle")}>굵게</ToggleButton></Case>
      <Case name="chat">
        <div style={{ width: 260, height: 200, display: "flex" }}>
          <ChatMessageList>{Array.from({ length: messages }, (_, id) => <ChatMessage key={id} side={id % 2 ? "sent" : "received"}>안녕하세요</ChatMessage>)}</ChatMessageList>
        </div>
      </Case>
      <Case name="say"><Button onClick={() => setMessages(messages + 1)}>말하기</Button></Case>
      <Case name="dial"><div style={{ height: 180, display: "flex", alignItems: "flex-end" }}><SpeedDial aria-label="새로 만들기" isFixed={false} actions={[{ label: "글", icon: "글", onSelect: nothing }]} /></div></Case>
      <Case name="slider"><div style={{ width: 240 }}><Slider aria-label="크기" defaultValue={5} max={10} /></div></Case>
      <Case name="range"><div style={{ width: 240 }}><RangeSlider aria-label="값" value={range} onValueChange={setRange} /></div></Case>
      <Case name="spinner"><LoadingSpinner /></Case>
      <Case name="modal"><Button onClick={() => setIsOpen(true)}>열기</Button></Case>
      <Modal open={isOpen} onClose={() => setIsOpen(false)} title="마른 붓">내용</Modal>
      <Case name="popover"><Popover trigger={<Button>받을 돈</Button>} content="내용" /></Case>
      <Case name="input"><Input aria-label="이름" defaultValue="가방" /></Case>
      <Case name="line"><Input aria-label="밑줄" variant="line" defaultValue="가방" /></Case>
      <Case name="alert"><Alert title="알림"><DateInput aria-label="날" value="2026-12-29" onValueChange={nothing} /></Alert></Case>
      <Case name="select"><Select aria-label="종류" options={PAIR} value="a" onValueChange={nothing} /></Case>
      <section data-chosen="" className="flex w-80 flex-col gap-3">
        {preset(1)}
        <Checkbox.Line checked onCheckedChange={nothing} aria-label="체크" />
        <Switch defaultChecked aria-label="켜기" />
        <Tabs defaultValue="a" items={PAIR.map((item) => ({ ...item, content: null }))} />
        <SideNav aria-label="메뉴" value="a" sections={[{ items: PAIR.map((item) => ({ ...item, href: "#" })) }]} />
        <List><ListItem isSelected onClick={nothing}>고른 줄</ListItem><ListItem>다른 줄</ListItem></List>
        <Chip selected onSelectedChange={nothing}>고른 칩</Chip>
        <ToggleButton defaultPressed>눌린 것</ToggleButton>
        <Button variant="tertiary">바로 사기</Button>
        <ul><ChatMessage side="sent">보낸 말</ChatMessage></ul>
      </section>
      <section data-off="">
        <List><ListItem disabled onClick={nothing}>끈 줄</ListItem></List>
        <SideNav aria-label="끈 메뉴" sections={[{ items: [{ value: "a", label: "하나", disabled: true }] }]} />
        <Button appearance="transparent" loading>지우는 중</Button>
        <TableCheckbox checked={false} indeterminate disabled ariaLabel="일부만 고른 것" />
      </section>
    </main>
  );
}
createRoot(document.getElementById("root")!).render(query.has("holders") ? <Holders /> : query.has("tall") || query.has("long") ? <Scrolls /> : query.has("scope") ? <Scoped /> : query.has("own") ? <Own /> : query.has("inside") ? <Inside /> : query.has("lists") ? <Lists /> : query.has("twins") ? <Twins /> : query.has("kinds") ? <Kinds /> : query.has("more") ? <More /> : query.has("labels") ? <Labels /> : <App />);
